"use server";

import { and, eq, inArray, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, schema } from "@/db";
import { requireRole } from "@/lib/auth/guards";
import {
  canSubmitAttendanceForDate,
  canUserEditSession,
  computeEditDeadlineAt,
  type AttendanceStatus,
} from "@/lib/attendance/rules";
import {
  correctAttendanceSchema,
  submitAttendanceSchema,
} from "@/lib/attendance/validation";
import { isPgUniqueViolation } from "@/lib/db-errors";
import { verifyBatchAccess } from "@/services/attendance";

export interface AttendanceActionState {
  success?: string;
  error?: string;
}

function parseEntriesJson(
  raw: FormDataEntryValue | null,
): Array<{ studentId: string; status: AttendanceStatus }> | null {
  if (typeof raw !== "string") return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed as Array<{ studentId: string; status: AttendanceStatus }>;
  } catch {
    return null;
  }
}

/**
 * Submits daily/session attendance for a batch in ONE atomic transaction:
 * 1. Verifies role (admin/teacher) + batch ownership/assignment.
 * 2. Prevents duplicate session for (centerId, batchId, sessionDate, sessionNumber).
 * 3. Uses server-generated timestamps ONLY (never client device clock).
 * 4. Inserts `attendance_sessions`, `attendance_records`, and initial `attendance_history`.
 */
export async function submitAttendanceAction(
  _prev: AttendanceActionState,
  formData: FormData,
): Promise<AttendanceActionState> {
  const { user, membership } = await requireRole(["admin", "teacher"]);
  const role = membership.role === "admin" ? "admin" : "teacher";

  const entries = parseEntriesJson(formData.get("entries"));
  const parsed = submitAttendanceSchema.safeParse({
    batchId: String(formData.get("batchId") ?? ""),
    sessionDate: String(formData.get("sessionDate") ?? ""),
    sessionNumber: formData.get("sessionNumber") ?? 1,
    entries: entries ?? [],
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "হাজিরার তথ্য সঠিক নয়।",
    };
  }

  const batch = await verifyBatchAccess(
    membership.centerId,
    user.profileId,
    role,
    parsed.data.batchId,
  );

  if (!batch) {
    return { error: "এই ব্যাচে হাজিরা নেওয়ার অনুমতি আপনার নেই।" };
  }

  const serverNow = new Date();
  if (!canSubmitAttendanceForDate(parsed.data.sessionDate, serverNow)) {
    return {
      error:
        "শুধুমাত্র আজকের তারিখের হাজিরা নেওয়া যাবে। পূর্বের বা পরবর্তী তারিখের হাজিরা জমা দেওয়া যাবে না।",
    };
  }

  const db = getDb();

  // Prevent duplicate submission for the same batch, date, and session number
  const existing = await db
    .select({ id: schema.attendanceSessions.id })
    .from(schema.attendanceSessions)
    .where(
      and(
        eq(schema.attendanceSessions.centerId, membership.centerId),
        eq(schema.attendanceSessions.batchId, parsed.data.batchId),
        eq(schema.attendanceSessions.sessionDate, parsed.data.sessionDate),
        eq(schema.attendanceSessions.sessionNumber, parsed.data.sessionNumber),
        isNull(schema.attendanceSessions.deletedAt),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    return {
      error:
        "এই ব্যাচ ও তারিখের হাজিরা আগেই জমা দেওয়া হয়েছে। প্রয়োজনে সংশোধন করুন।",
    };
  }

  // Verify every studentId belongs to this center and batch
  const submittedStudentIds = parsed.data.entries.map((e) => e.studentId);
  const validStudents = await db
    .select({ id: schema.students.id })
    .from(schema.students)
    .where(
      and(
        eq(schema.students.centerId, membership.centerId),
        eq(schema.students.batchId, parsed.data.batchId),
        inArray(schema.students.id, submittedStudentIds),
        isNull(schema.students.deletedAt),
      ),
    );

  const validIdSet = new Set(validStudents.map((s) => s.id));
  const cleanEntries = parsed.data.entries.filter((e) =>
    validIdSet.has(e.studentId),
  );

  if (cleanEntries.length === 0) {
    return { error: "এই ব্যাচে কোনো বৈধ শিক্ষার্থী পাওয়া যায়নি।" };
  }

  const editDeadlineAt = computeEditDeadlineAt(
    parsed.data.sessionDate,
    batch.defaultEndTime,
    serverNow,
  );

  try {
    await db.transaction(async (tx) => {
      const [session] = await tx
        .insert(schema.attendanceSessions)
        .values({
          centerId: membership.centerId,
          batchId: parsed.data.batchId,
          sessionDate: parsed.data.sessionDate,
          sessionNumber: parsed.data.sessionNumber,
          classStartTime: batch.defaultStartTime,
          classEndTime: batch.defaultEndTime,
          editDeadlineAt,
          submittedBy: user.profileId,
          submittedAt: serverNow,
          updatedBy: user.profileId,
          updatedAt: serverNow,
        })
        .returning({ id: schema.attendanceSessions.id });

      if (!session) {
        throw new Error("Failed to create attendance session");
      }

      const insertedRecords = await tx
        .insert(schema.attendanceRecords)
        .values(
          cleanEntries.map((entry) => ({
            centerId: membership.centerId,
            sessionId: session.id,
            studentId: entry.studentId,
            status: entry.status,
            createdBy: user.profileId,
            createdAt: serverNow,
            updatedBy: user.profileId,
            updatedAt: serverNow,
          })),
        )
        .returning({
          id: schema.attendanceRecords.id,
          studentId: schema.attendanceRecords.studentId,
          status: schema.attendanceRecords.status,
        });

      await tx.insert(schema.attendanceHistory).values(
        insertedRecords.map((rec) => ({
          centerId: membership.centerId,
          attendanceRecordId: rec.id,
          sessionId: session.id,
          studentId: rec.studentId,
          previousStatus: null,
          newStatus: rec.status,
          changedBy: user.profileId,
          changedAt: serverNow,
          reason: "প্রাথমিক হাজিরা জমা",
        })),
      );
    });
  } catch (error) {
    if (isPgUniqueViolation(error)) {
      return {
        error:
          "এই ব্যাচ ও তারিখের হাজিরা আগেই জমা দেওয়া হয়েছে। প্রয়োজনে সংশোধন করুন।",
      };
    }
    throw error;
  }

  revalidatePath("/admin");
  revalidatePath("/admin/attendance");
  revalidatePath("/teacher");
  revalidatePath("/teacher/attendance");
  revalidatePath("/guardian");
  revalidatePath("/guardian/attendance");
  revalidatePath("/guardian/reports");

  return { success: "হাজিরা জমা হয়েছে ✓" };
}

/**
 * Corrects an existing attendance session with strict server-side same-day edit-lock enforcement:
 * - Attendance can ONLY be edited on the same Asia/Dhaka calendar day as `sessionDate`.
 * - On the same day: Teachers can edit until `editDeadlineAt`; Admins can edit anytime.
 * - Every modified student record appends an immutable row to `attendance_history`.
 */
export async function correctAttendanceAction(
  _prev: AttendanceActionState,
  formData: FormData,
): Promise<AttendanceActionState> {
  const { user, membership } = await requireRole(["admin", "teacher"]);
  const role = membership.role === "admin" ? "admin" : "teacher";

  const entries = parseEntriesJson(formData.get("entries"));
  const parsed = correctAttendanceSchema.safeParse({
    sessionId: String(formData.get("sessionId") ?? ""),
    reason: String(formData.get("reason") ?? ""),
    entries: entries ?? [],
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "সংশোধনের তথ্য সঠিক নয়।",
    };
  }

  const db = getDb();
  const [session] = await db
    .select({
      id: schema.attendanceSessions.id,
      batchId: schema.attendanceSessions.batchId,
      sessionDate: schema.attendanceSessions.sessionDate,
      editDeadlineAt: schema.attendanceSessions.editDeadlineAt,
    })
    .from(schema.attendanceSessions)
    .where(
      and(
        eq(schema.attendanceSessions.id, parsed.data.sessionId),
        eq(schema.attendanceSessions.centerId, membership.centerId),
        isNull(schema.attendanceSessions.deletedAt),
      ),
    )
    .limit(1);

  if (!session) {
    return { error: "হাজিরা সেশনটি পাওয়া যায়নি।" };
  }

  const batch = await verifyBatchAccess(
    membership.centerId,
    user.profileId,
    role,
    session.batchId,
  );
  if (!batch) {
    return { error: "এই ব্যাচের হাজিরা সংশোধন করার অনুমতি আপনার নেই।" };
  }

  const serverNow = new Date();
  if (
    !canUserEditSession(
      role,
      session.editDeadlineAt,
      serverNow,
      session.sessionDate,
    )
  ) {
    return {
      error:
        "যেদিনের হাজিরা সেদিন ছাড়া (অথবা ক্লাসের সময় শেষ হওয়ার পর) আর সংশোধন করা যাবে না।",
    };
  }

  const existingRecords = await db
    .select({
      id: schema.attendanceRecords.id,
      studentId: schema.attendanceRecords.studentId,
      status: schema.attendanceRecords.status,
    })
    .from(schema.attendanceRecords)
    .where(
      and(
        eq(schema.attendanceRecords.centerId, membership.centerId),
        eq(schema.attendanceRecords.sessionId, session.id),
        isNull(schema.attendanceRecords.deletedAt),
      ),
    );

  const existingMap = new Map(existingRecords.map((r) => [r.studentId, r]));
  const changes: Array<{
    recordId: string;
    studentId: string;
    previousStatus: AttendanceStatus;
    newStatus: AttendanceStatus;
  }> = [];

  for (const entry of parsed.data.entries) {
    const current = existingMap.get(entry.studentId);
    if (current && current.status !== entry.status) {
      changes.push({
        recordId: current.id,
        studentId: entry.studentId,
        previousStatus: current.status,
        newStatus: entry.status,
      });
    }
  }

  if (changes.length === 0) {
    return { success: "কোনো পরিবর্তন ছিল না।" };
  }

  await db.transaction(async (tx) => {
    for (const change of changes) {
      await tx
        .update(schema.attendanceRecords)
        .set({
          status: change.newStatus,
          updatedBy: user.profileId,
          updatedAt: serverNow,
        })
        .where(
          and(
            eq(schema.attendanceRecords.id, change.recordId),
            eq(schema.attendanceRecords.centerId, membership.centerId),
          ),
        );
    }

    await tx
      .update(schema.attendanceSessions)
      .set({
        updatedBy: user.profileId,
        updatedAt: serverNow,
      })
      .where(eq(schema.attendanceSessions.id, session.id));

    await tx.insert(schema.attendanceHistory).values(
      changes.map((c) => ({
        centerId: membership.centerId,
        attendanceRecordId: c.recordId,
        sessionId: session.id,
        studentId: c.studentId,
        previousStatus: c.previousStatus,
        newStatus: c.newStatus,
        changedBy: user.profileId,
        changedAt: serverNow,
        reason:
          parsed.data.reason ??
          (role === "admin" ? "পরিচালক কর্তৃক সংশোধন" : "শিক্ষক কর্তৃক সংশোধন"),
      })),
    );
  });

  revalidatePath("/admin");
  revalidatePath("/admin/attendance");
  revalidatePath("/teacher");
  revalidatePath("/teacher/attendance");
  revalidatePath("/guardian");
  revalidatePath("/guardian/attendance");
  revalidatePath("/guardian/reports");

  return { success: `হাজিরা সংশোধন সংরক্ষণ হয়েছে (${changes.length} জন) ✓` };
}
