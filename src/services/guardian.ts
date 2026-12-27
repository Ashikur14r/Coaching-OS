import { and, asc, desc, eq, gte, inArray, isNull, lte } from "drizzle-orm";
import { getDb, schema } from "@/db";

export interface LinkedChild {
  studentId: string;
  fullName: string;
  rollNumber: string;
  className: string;
  batchName: string;
  relationship: string;
  status: "active" | "inactive";
}

/**
 * Returns ONLY students explicitly linked to this guardian profile inside this center.
 * Core security boundary: a guardian can NEVER access unrelated students.
 */
export async function listGuardianLinkedChildren(
  centerId: string,
  guardianProfileId: string,
): Promise<LinkedChild[]> {
  const db = getDb();

  return db
    .select({
      studentId: schema.students.id,
      fullName: schema.students.fullName,
      rollNumber: schema.students.rollNumber,
      className: schema.classes.name,
      batchName: schema.batches.name,
      relationship: schema.studentGuardians.relationship,
      status: schema.students.status,
    })
    .from(schema.guardians)
    .innerJoin(
      schema.studentGuardians,
      eq(schema.studentGuardians.guardianId, schema.guardians.id),
    )
    .innerJoin(
      schema.students,
      eq(schema.studentGuardians.studentId, schema.students.id),
    )
    .innerJoin(schema.classes, eq(schema.students.classId, schema.classes.id))
    .innerJoin(schema.batches, eq(schema.students.batchId, schema.batches.id))
    .where(
      and(
        eq(schema.guardians.centerId, centerId),
        eq(schema.guardians.profileId, guardianProfileId),
        isNull(schema.guardians.deletedAt),
        isNull(schema.students.deletedAt),
      ),
    )
    .orderBy(asc(schema.students.fullName));
}

/**
 * Safely selects a linked child from the guardian's authorized list.
 * Any tampered or foreign `requestedStudentId` is strictly ignored.
 */
export function selectAuthorizedChild(
  linkedChildren: readonly LinkedChild[],
  requestedStudentId?: string,
): LinkedChild | null {
  if (linkedChildren.length === 0) return null;
  if (requestedStudentId) {
    const matched = linkedChildren.find(
      (c) => c.studentId === requestedStudentId,
    );
    if (matched) return matched;
  }
  return linkedChildren[0] ?? null;
}

export interface GuardianAttendanceRecord {
  recordId: string;
  sessionDate: string;
  sessionNumber: number;
  batchName: string;
  status: "present" | "absent";
}

/**
 * Loads attendance records for ONE already-authorized linked child within a date range.
 */
export async function getChildAttendanceInRange(
  centerId: string,
  authorizedStudentId: string,
  startDate: string,
  endDate: string,
): Promise<GuardianAttendanceRecord[]> {
  const db = getDb();

  return db
    .select({
      recordId: schema.attendanceRecords.id,
      sessionDate: schema.attendanceSessions.sessionDate,
      sessionNumber: schema.attendanceSessions.sessionNumber,
      batchName: schema.batches.name,
      status: schema.attendanceRecords.status,
    })
    .from(schema.attendanceRecords)
    .innerJoin(
      schema.attendanceSessions,
      eq(schema.attendanceRecords.sessionId, schema.attendanceSessions.id),
    )
    .innerJoin(
      schema.batches,
      eq(schema.attendanceSessions.batchId, schema.batches.id),
    )
    .where(
      and(
        eq(schema.attendanceRecords.centerId, centerId),
        eq(schema.attendanceRecords.studentId, authorizedStudentId),
        gte(schema.attendanceSessions.sessionDate, startDate),
        lte(schema.attendanceSessions.sessionDate, endDate),
        isNull(schema.attendanceRecords.deletedAt),
        isNull(schema.attendanceSessions.deletedAt),
      ),
    )
    .orderBy(
      desc(schema.attendanceSessions.sessionDate),
      desc(schema.attendanceSessions.sessionNumber),
    );
}

export interface PublishedExamSummary {
  examinationId: string;
  title: string;
  examDate: string;
  subjects: Array<{
    subjectName: string;
    maxMarks: number;
    passMarks: number | null;
    obtainedMarks: string | null;
    isAbsent: boolean;
  }>;
  totalObtained: number;
  totalMax: number;
}

/**
 * Loads ONLY `published` examinations & results for an authorized linked child.
 * Draft exams are strictly excluded.
 */
export async function getChildPublishedExams(
  centerId: string,
  authorizedStudentId: string,
  dateRange?: { startDate: string; endDate: string },
): Promise<PublishedExamSummary[]> {
  const db = getDb();

  const conditions = [
    eq(schema.examResults.centerId, centerId),
    eq(schema.examResults.studentId, authorizedStudentId),
    eq(schema.examinations.status, "published"),
    isNull(schema.examinations.deletedAt),
    isNull(schema.examResults.deletedAt),
  ];

  if (dateRange) {
    conditions.push(gte(schema.examinations.examDate, dateRange.startDate));
    conditions.push(lte(schema.examinations.examDate, dateRange.endDate));
  }

  const rows = await db
    .select({
      examinationId: schema.examinations.id,
      title: schema.examinations.title,
      examDate: schema.examinations.examDate,
      subjectName: schema.subjects.name,
      maxMarks: schema.examSubjects.maxMarks,
      passMarks: schema.examSubjects.passMarks,
      obtainedMarks: schema.examResults.obtainedMarks,
      isAbsent: schema.examResults.isAbsent,
    })
    .from(schema.examResults)
    .innerJoin(
      schema.examinations,
      eq(schema.examResults.examinationId, schema.examinations.id),
    )
    .innerJoin(
      schema.examSubjects,
      eq(schema.examResults.examSubjectId, schema.examSubjects.id),
    )
    .innerJoin(
      schema.subjects,
      eq(schema.examSubjects.subjectId, schema.subjects.id),
    )
    .where(and(...conditions))
    .orderBy(desc(schema.examinations.examDate), asc(schema.subjects.name));

  const grouped = new Map<string, PublishedExamSummary>();

  for (const row of rows) {
    let exam = grouped.get(row.examinationId);
    if (!exam) {
      exam = {
        examinationId: row.examinationId,
        title: row.title,
        examDate: row.examDate,
        subjects: [],
        totalObtained: 0,
        totalMax: 0,
      };
      grouped.set(row.examinationId, exam);
    }

    exam.subjects.push({
      subjectName: row.subjectName,
      maxMarks: row.maxMarks,
      passMarks: row.passMarks,
      obtainedMarks: row.obtainedMarks,
      isAbsent: row.isAbsent,
    });

    exam.totalMax += row.maxMarks;
    if (!row.isAbsent && row.obtainedMarks !== null) {
      exam.totalObtained += Number(row.obtainedMarks);
    }
  }

  return Array.from(grouped.values());
}

/**
 * Loads ONLY guardian-visible teacher comments (`isVisibleToGuardian = true`)
 * for an authorized linked child. Optionally scoped to a specific date range
 * (Asia/Dhaka month bounds) for monthly progress reports.
 */
export async function getChildTeacherComments(
  centerId: string,
  authorizedStudentId: string,
  limit = 20,
  dateRange?: { startDate: string; endDate: string },
) {
  const db = getDb();

  const conditions = [
    eq(schema.teacherComments.centerId, centerId),
    eq(schema.teacherComments.studentId, authorizedStudentId),
    eq(schema.teacherComments.isVisibleToGuardian, true),
    isNull(schema.teacherComments.deletedAt),
  ];

  if (dateRange) {
    const startTs = new Date(`${dateRange.startDate}T00:00:00+06:00`);
    const endTs = new Date(`${dateRange.endDate}T23:59:59.999+06:00`);
    conditions.push(gte(schema.teacherComments.createdAt, startTs));
    conditions.push(lte(schema.teacherComments.createdAt, endTs));
  }

  return db
    .select({
      id: schema.teacherComments.id,
      comment: schema.teacherComments.comment,
      teacherName: schema.profiles.fullName,
      examTitle: schema.examinations.title,
      createdAt: schema.teacherComments.createdAt,
    })
    .from(schema.teacherComments)
    .innerJoin(
      schema.profiles,
      eq(schema.teacherComments.teacherProfileId, schema.profiles.id),
    )
    .leftJoin(
      schema.examinations,
      and(
        eq(schema.teacherComments.examinationId, schema.examinations.id),
        inArray(schema.examinations.status, ["published"]),
      ),
    )
    .where(and(...conditions))
    .orderBy(desc(schema.teacherComments.createdAt))
    .limit(limit);
}
