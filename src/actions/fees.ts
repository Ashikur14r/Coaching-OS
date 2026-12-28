"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, schema } from "@/db";
import { requireRole } from "@/lib/auth/guards";
import { isPgUniqueViolation } from "@/lib/db-errors";
import {
  markFeeDueSchema,
  recordFeePaymentSchema,
} from "@/lib/fees/validation";
import { logWarn } from "@/lib/logger";

export interface FeeActionState {
  success?: string;
  error?: string;
}

function revalidateFeePaths(): void {
  revalidatePath("/admin");
  revalidatePath("/admin/fees");
  revalidatePath("/guardian");
  revalidatePath("/guardian/reports");
}

async function appendFeeHistory(entry: {
  centerId: string;
  studentFeeId: string;
  studentId: string;
  feeMonth: string;
  previousStatus: "paid" | "due" | null;
  newStatus: "paid" | "due";
  previousAmount: number | null;
  newAmount: number;
  note: string | null;
  changedBy: string;
  changedAt: Date;
}): Promise<void> {
  try {
    const db = getDb();
    await db.insert(schema.studentFeeHistory).values(entry);
  } catch (error) {
    // Graceful degradation if migration 0006 hasn't been applied yet on a live DB
    logWarn("fees.history_insert_skipped", {
      reason: error instanceof Error ? error.message : String(error),
    });
  }
}

/**
 * Marks a student's monthly tuition fee as Paid (`পরিশোধিত ✓`) with server timestamp
 * and immutable audit trail in `student_fee_history`.
 * Strictly Admin-only and center-scoped.
 */
export async function recordFeePaymentAction(
  _prev: FeeActionState,
  formData: FormData,
): Promise<FeeActionState> {
  const { user, membership } = await requireRole(["admin"]);

  const parsed = recordFeePaymentSchema.safeParse({
    studentId: String(formData.get("studentId") ?? ""),
    feeMonth: String(formData.get("feeMonth") ?? ""),
    amount: String(formData.get("amount") ?? ""),
    note: String(formData.get("note") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "বেতনের তথ্য সঠিক নয়।",
    };
  }

  const db = getDb();

  // Verify student belongs to this center
  const [validStudent] = await db
    .select({ id: schema.students.id })
    .from(schema.students)
    .where(
      and(
        eq(schema.students.id, parsed.data.studentId),
        eq(schema.students.centerId, membership.centerId),
        isNull(schema.students.deletedAt),
      ),
    )
    .limit(1);

  if (!validStudent) {
    return { error: "শিক্ষার্থী পাওয়া যায়নি।" };
  }

  const serverNow = new Date();

  const [existing] = await db
    .select({
      id: schema.studentFees.id,
      status: schema.studentFees.status,
      amount: schema.studentFees.amount,
    })
    .from(schema.studentFees)
    .where(
      and(
        eq(schema.studentFees.centerId, membership.centerId),
        eq(schema.studentFees.studentId, parsed.data.studentId),
        eq(schema.studentFees.feeMonth, parsed.data.feeMonth),
        isNull(schema.studentFees.deletedAt),
      ),
    )
    .limit(1);

  let feeRecordId: string;
  try {
    if (existing) {
      await db
        .update(schema.studentFees)
        .set({
          amount: parsed.data.amount,
          status: "paid",
          paidAt: serverNow,
          note: parsed.data.note,
          recordedBy: user.profileId,
          updatedAt: serverNow,
        })
        .where(
          and(
            eq(schema.studentFees.id, existing.id),
            eq(schema.studentFees.centerId, membership.centerId),
          ),
        );
      feeRecordId = existing.id;
    } else {
      const [inserted] = await db
        .insert(schema.studentFees)
        .values({
          centerId: membership.centerId,
          studentId: parsed.data.studentId,
          feeMonth: parsed.data.feeMonth,
          amount: parsed.data.amount,
          status: "paid",
          paidAt: serverNow,
          note: parsed.data.note,
          recordedBy: user.profileId,
          createdAt: serverNow,
          updatedAt: serverNow,
        })
        .returning({ id: schema.studentFees.id });

      if (!inserted) {
        return { error: "বেতন সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।" };
      }
      feeRecordId = inserted.id;
    }
  } catch (error) {
    if (isPgUniqueViolation(error)) {
      return {
        error:
          "এই শিক্ষার্থীর এই মাসের বেতন ইতিমধ্যেই সংরক্ষণ করা হয়েছে। পেজ রিফ্রেশ করে দেখুন।",
      };
    }
    throw error;
  }

  await appendFeeHistory({
    centerId: membership.centerId,
    studentFeeId: feeRecordId,
    studentId: parsed.data.studentId,
    feeMonth: parsed.data.feeMonth,
    previousStatus: existing?.status ?? null,
    newStatus: "paid",
    previousAmount: existing?.amount ?? null,
    newAmount: parsed.data.amount,
    note: parsed.data.note,
    changedBy: user.profileId,
    changedAt: serverNow,
  });

  revalidateFeePaths();
  return { success: "বেতন পরিশোধিত হিসেবে সংরক্ষণ হয়েছে ✓" };
}

/**
 * Reverts a student's monthly fee back to Due (`বাকি আছে`) and logs the reversal
 * in `student_fee_history`.
 */
export async function markFeeDueAction(formData: FormData): Promise<void> {
  const { user, membership } = await requireRole(["admin"]);

  const parsed = markFeeDueSchema.safeParse({
    studentId: String(formData.get("studentId") ?? ""),
    feeMonth: String(formData.get("feeMonth") ?? ""),
  });

  if (!parsed.success) {
    logWarn("fees.mark_due_invalid_input", {
      centerId: membership.centerId,
      issue: parsed.error.issues[0]?.message ?? "invalid",
    });
    return;
  }

  const db = getDb();
  const [existing] = await db
    .select({
      id: schema.studentFees.id,
      status: schema.studentFees.status,
      amount: schema.studentFees.amount,
    })
    .from(schema.studentFees)
    .where(
      and(
        eq(schema.studentFees.centerId, membership.centerId),
        eq(schema.studentFees.studentId, parsed.data.studentId),
        eq(schema.studentFees.feeMonth, parsed.data.feeMonth),
        isNull(schema.studentFees.deletedAt),
      ),
    )
    .limit(1);

  if (!existing) {
    logWarn("fees.mark_due_not_found", {
      centerId: membership.centerId,
      studentId: parsed.data.studentId,
      feeMonth: parsed.data.feeMonth,
    });
    return;
  }

  const serverNow = new Date();
  await db
    .update(schema.studentFees)
    .set({
      status: "due",
      paidAt: null,
      recordedBy: user.profileId,
      updatedAt: serverNow,
    })
    .where(
      and(
        eq(schema.studentFees.id, existing.id),
        eq(schema.studentFees.centerId, membership.centerId),
      ),
    );

  await appendFeeHistory({
    centerId: membership.centerId,
    studentFeeId: existing.id,
    studentId: parsed.data.studentId,
    feeMonth: parsed.data.feeMonth,
    previousStatus: existing.status,
    newStatus: "due",
    previousAmount: existing.amount,
    newAmount: existing.amount,
    note: "পরিশোধিত থেকে বাকি করা হয়েছে",
    changedBy: user.profileId,
    changedAt: serverNow,
  });

  revalidateFeePaths();
}
