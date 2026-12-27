import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";
import { getDb, schema } from "@/db";
import {
  canUserEditSession,
  getDhakaTodayIso,
  type AttendanceStatus,
} from "@/lib/attendance/rules";

export interface AccessibleBatch {
  id: string;
  name: string;
  className: string;
  defaultStartTime: string | null;
  defaultEndTime: string | null;
  scheduleNote: string | null;
}

/**
 * Returns batches the user is authorized to take attendance for:
 * - Admin: all active batches in their center.
 * - Teacher: ONLY batches explicitly assigned to them in `teacher_batch_assignments`.
 */
export async function getAccessibleBatchesForAttendance(
  centerId: string,
  profileId: string,
  role: "admin" | "teacher",
): Promise<AccessibleBatch[]> {
  const db = getDb();

  if (role === "admin") {
    return db
      .select({
        id: schema.batches.id,
        name: schema.batches.name,
        className: schema.classes.name,
        defaultStartTime: schema.batches.defaultStartTime,
        defaultEndTime: schema.batches.defaultEndTime,
        scheduleNote: schema.batches.scheduleNote,
      })
      .from(schema.batches)
      .innerJoin(schema.classes, eq(schema.batches.classId, schema.classes.id))
      .where(
        and(
          eq(schema.batches.centerId, centerId),
          eq(schema.batches.isActive, true),
          isNull(schema.batches.deletedAt),
          isNull(schema.classes.deletedAt),
        ),
      )
      .orderBy(asc(schema.classes.displayOrder), asc(schema.batches.name));
  }

  return db
    .select({
      id: schema.batches.id,
      name: schema.batches.name,
      className: schema.classes.name,
      defaultStartTime: schema.batches.defaultStartTime,
      defaultEndTime: schema.batches.defaultEndTime,
      scheduleNote: schema.batches.scheduleNote,
    })
    .from(schema.teacherBatchAssignments)
    .innerJoin(
      schema.batches,
      eq(schema.teacherBatchAssignments.batchId, schema.batches.id),
    )
    .innerJoin(schema.classes, eq(schema.batches.classId, schema.classes.id))
    .where(
      and(
        eq(schema.teacherBatchAssignments.centerId, centerId),
        eq(schema.teacherBatchAssignments.teacherProfileId, profileId),
        eq(schema.batches.isActive, true),
        isNull(schema.batches.deletedAt),
        isNull(schema.classes.deletedAt),
      ),
    )
    .orderBy(asc(schema.classes.displayOrder), asc(schema.batches.name));
}

/**
 * Returns the set of batch IDs that already have at least one attendance session submitted today (Dhaka time).
 */
export async function getTodaySubmittedBatchIds(
  centerId: string,
  batchIds: string[],
): Promise<Set<string>> {
  if (batchIds.length === 0) return new Set();

  const db = getDb();
  const todayIso = getDhakaTodayIso();

  const rows = await db
    .select({ batchId: schema.attendanceSessions.batchId })
    .from(schema.attendanceSessions)
    .where(
      and(
        eq(schema.attendanceSessions.centerId, centerId),
        eq(schema.attendanceSessions.sessionDate, todayIso),
        inArray(schema.attendanceSessions.batchId, batchIds),
        isNull(schema.attendanceSessions.deletedAt),
      ),
    );

  return new Set(rows.map((r) => r.batchId));
}

/**
 * Verifies whether a teacher or admin is authorized to access a specific batch.
 */
export async function verifyBatchAccess(
  centerId: string,
  profileId: string,
  role: "admin" | "teacher",
  batchId: string,
): Promise<AccessibleBatch | null> {
  const batches = await getAccessibleBatchesForAttendance(
    centerId,
    profileId,
    role,
  );
  return batches.find((b) => b.id === batchId) ?? null;
}

export interface AttendanceSheetStudent {
  studentId: string;
  fullName: string;
  rollNumber: string;
  status: AttendanceStatus;
}

export interface AttendanceSheetData {
  batch: AccessibleBatch;
  sessionDate: string;
  sessionNumber: number;
  existingSession: {
    id: string;
    submittedByName: string;
    submittedAt: Date;
    updatedByName: string;
    updatedAt: Date;
    editDeadlineAt: Date;
    canEdit: boolean;
  } | null;
  students: AttendanceSheetStudent[];
}

/**
 * Loads the student attendance sheet for a given batch, date, and session number.
 * - If no session exists yet, defaults EVERY active student to `present` ("উপস্থিত").
 * - If a session exists, loads saved statuses and computes server-enforced `canEdit`.
 */
export async function getAttendanceSessionSheet(
  centerId: string,
  profileId: string,
  role: "admin" | "teacher",
  batchId: string,
  sessionDate: string,
  sessionNumber = 1,
): Promise<AttendanceSheetData | null> {
  const batch = await verifyBatchAccess(centerId, profileId, role, batchId);
  if (!batch) {
    return null;
  }

  const db = getDb();

  const [studentRows, [sessionRow]] = await Promise.all([
    db
      .select({
        id: schema.students.id,
        fullName: schema.students.fullName,
        rollNumber: schema.students.rollNumber,
      })
      .from(schema.students)
      .where(
        and(
          eq(schema.students.centerId, centerId),
          eq(schema.students.batchId, batchId),
          eq(schema.students.status, "active"),
          isNull(schema.students.deletedAt),
        ),
      )
      .orderBy(asc(schema.students.rollNumber), asc(schema.students.fullName)),

    db
      .select({
        id: schema.attendanceSessions.id,
        submittedBy: schema.attendanceSessions.submittedBy,
        submittedAt: schema.attendanceSessions.submittedAt,
        updatedBy: schema.attendanceSessions.updatedBy,
        updatedAt: schema.attendanceSessions.updatedAt,
        editDeadlineAt: schema.attendanceSessions.editDeadlineAt,
      })
      .from(schema.attendanceSessions)
      .where(
        and(
          eq(schema.attendanceSessions.centerId, centerId),
          eq(schema.attendanceSessions.batchId, batchId),
          eq(schema.attendanceSessions.sessionDate, sessionDate),
          eq(schema.attendanceSessions.sessionNumber, sessionNumber),
          isNull(schema.attendanceSessions.deletedAt),
        ),
      )
      .limit(1),
  ]);

  if (!sessionRow) {
    return {
      batch,
      sessionDate,
      sessionNumber,
      existingSession: null,
      students: studentRows.map((s) => ({
        studentId: s.id,
        fullName: s.fullName,
        rollNumber: s.rollNumber,
        status: "present",
      })),
    };
  }

  const [recordRows, profileRows] = await Promise.all([
    db
      .select({
        studentId: schema.attendanceRecords.studentId,
        status: schema.attendanceRecords.status,
      })
      .from(schema.attendanceRecords)
      .where(
        and(
          eq(schema.attendanceRecords.centerId, centerId),
          eq(schema.attendanceRecords.sessionId, sessionRow.id),
          isNull(schema.attendanceRecords.deletedAt),
        ),
      ),

    db
      .select({
        id: schema.profiles.id,
        fullName: schema.profiles.fullName,
      })
      .from(schema.profiles)
      .where(
        inArray(schema.profiles.id, [
          sessionRow.submittedBy,
          sessionRow.updatedBy,
        ]),
      ),
  ]);

  const statusByStudent = new Map<string, AttendanceStatus>();
  for (const r of recordRows) {
    statusByStudent.set(r.studentId, r.status);
  }

  const nameByProfile = new Map<string, string>();
  for (const p of profileRows) {
    nameByProfile.set(p.id, p.fullName);
  }

  const serverNow = new Date();

  return {
    batch,
    sessionDate,
    sessionNumber,
    existingSession: {
      id: sessionRow.id,
      submittedByName: nameByProfile.get(sessionRow.submittedBy) ?? "অজানা",
      submittedAt: sessionRow.submittedAt,
      updatedByName: nameByProfile.get(sessionRow.updatedBy) ?? "অজানা",
      updatedAt: sessionRow.updatedAt,
      editDeadlineAt: sessionRow.editDeadlineAt,
      canEdit: canUserEditSession(
        role,
        sessionRow.editDeadlineAt,
        serverNow,
        sessionDate,
      ),
    },
    students: studentRows.map((s) => ({
      studentId: s.id,
      fullName: s.fullName,
      rollNumber: s.rollNumber,
      status: statusByStudent.get(s.id) ?? "present",
    })),
  };
}

/**
 * Returns recent attendance activity & correction history for Admin audit view.
 */
export async function listRecentAttendanceHistory(centerId: string, limit = 25) {
  const db = getDb();

  return db
    .select({
      id: schema.attendanceHistory.id,
      sessionDate: schema.attendanceSessions.sessionDate,
      sessionNumber: schema.attendanceSessions.sessionNumber,
      batchName: schema.batches.name,
      studentName: schema.students.fullName,
      rollNumber: schema.students.rollNumber,
      previousStatus: schema.attendanceHistory.previousStatus,
      newStatus: schema.attendanceHistory.newStatus,
      changedByName: schema.profiles.fullName,
      changedAt: schema.attendanceHistory.changedAt,
      reason: schema.attendanceHistory.reason,
    })
    .from(schema.attendanceHistory)
    .innerJoin(
      schema.attendanceSessions,
      eq(schema.attendanceHistory.sessionId, schema.attendanceSessions.id),
    )
    .innerJoin(
      schema.batches,
      eq(schema.attendanceSessions.batchId, schema.batches.id),
    )
    .innerJoin(
      schema.students,
      eq(schema.attendanceHistory.studentId, schema.students.id),
    )
    .innerJoin(
      schema.profiles,
      eq(schema.attendanceHistory.changedBy, schema.profiles.id),
    )
    .where(eq(schema.attendanceHistory.centerId, centerId))
    .orderBy(desc(schema.attendanceHistory.changedAt))
    .limit(limit);
}

/**
 * Computes today's (Asia/Dhaka) attendance overview for Admin dashboard.
 */
export async function getTodayAttendanceOverview(centerId: string) {
  const db = getDb();
  const todayIso = getDhakaTodayIso();

  const [allBatches, todaySessions, todayRecords] = await Promise.all([
    db
      .select({
        id: schema.batches.id,
        name: schema.batches.name,
        className: schema.classes.name,
        defaultStartTime: schema.batches.defaultStartTime,
        defaultEndTime: schema.batches.defaultEndTime,
      })
      .from(schema.batches)
      .innerJoin(schema.classes, eq(schema.batches.classId, schema.classes.id))
      .where(
        and(
          eq(schema.batches.centerId, centerId),
          eq(schema.batches.isActive, true),
          isNull(schema.batches.deletedAt),
          isNull(schema.classes.deletedAt),
        ),
      )
      .orderBy(asc(schema.classes.displayOrder), asc(schema.batches.name)),

    db
      .select({
        id: schema.attendanceSessions.id,
        batchId: schema.attendanceSessions.batchId,
      })
      .from(schema.attendanceSessions)
      .where(
        and(
          eq(schema.attendanceSessions.centerId, centerId),
          eq(schema.attendanceSessions.sessionDate, todayIso),
          isNull(schema.attendanceSessions.deletedAt),
        ),
      ),

    db
      .select({
        status: schema.attendanceRecords.status,
      })
      .from(schema.attendanceRecords)
      .innerJoin(
        schema.attendanceSessions,
        eq(schema.attendanceRecords.sessionId, schema.attendanceSessions.id),
      )
      .where(
        and(
          eq(schema.attendanceRecords.centerId, centerId),
          eq(schema.attendanceSessions.sessionDate, todayIso),
          isNull(schema.attendanceSessions.deletedAt),
          isNull(schema.attendanceRecords.deletedAt),
        ),
      ),
  ]);

  const submittedBatchIds = new Set(todaySessions.map((s) => s.batchId));
  const pendingBatchList = allBatches.filter(
    (b) => !submittedBatchIds.has(b.id),
  );
  const pendingBatches = pendingBatchList.length;

  let presentCount = 0;
  for (const r of todayRecords) {
    if (r.status === "present") presentCount += 1;
  }

  return {
    todayIso,
    totalBatches: allBatches.length,
    submittedBatches: submittedBatchIds.size,
    pendingBatches,
    pendingBatchList,
    totalMarked: todayRecords.length,
    presentCount,
    absentCount: todayRecords.length - presentCount,
  };
}
