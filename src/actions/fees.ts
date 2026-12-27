"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, schema } from "@/db";
import { requireRole } from "@/lib/auth/guards";
import {
  markFeeDueSchema,
  recordFeePaymentSchema,
} from "@/lib/fees/validation";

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

/**
 * Marks a student's monthly tuition fee as Paid (`পরিশোধিত ✓`) with server timestamp.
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
    .select({ id: schema.studentFees.id })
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
  } else {
    await db.insert(schema.studentFees).values({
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
    });
  }

  revalidateFeePaths();
  return { success: "বেতন পরিশোধিত হিসেবে সংরক্ষণ হয়েছে ✓" };
}

/**
 * Reverts a student's monthly fee back to Due (`বাকি আছে`) in case of accidental tap.
 */
export async function markFeeDueAction(formData: FormData): Promise<void> {
  const { user, membership } = await requireRole(["admin"]);

  const parsed = markFeeDueSchema.safeParse({
    studentId: String(formData.get("studentId") ?? ""),
    feeMonth: String(formData.get("feeMonth") ?? ""),
  });

  if (!parsed.success) return;

  const db = getDb();
  await db
    .update(schema.studentFees)
    .set({
      status: "due",
      paidAt: null,
      recordedBy: user.profileId,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(schema.studentFees.centerId, membership.centerId),
        eq(schema.studentFees.studentId, parsed.data.studentId),
        eq(schema.studentFees.feeMonth, parsed.data.feeMonth),
        isNull(schema.studentFees.deletedAt),
      ),
    );

  revalidateFeePaths();
}
