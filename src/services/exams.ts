import { and, asc, count, desc, eq, inArray, isNull } from "drizzle-orm";
import { getDb, schema } from "@/db";

export interface ExamListItem {
  id: string;
  title: string;
  examDate: string;
  status: "draft" | "published";
  classId: string;
  className: string;
  batchId: string | null;
  batchName: string | null;
  publishedAt: Date | null;
  subjectCount: number;
}

async function getTeacherAssignedBatchIds(
  centerId: string,
  teacherProfileId: string,
): Promise<string[]> {
  const db = getDb();
  const rows = await db
    .select({ batchId: schema.teacherBatchAssignments.batchId })
    .from(schema.teacherBatchAssignments)
    .where(
      and(
        eq(schema.teacherBatchAssignments.centerId, centerId),
        eq(schema.teacherBatchAssignments.teacherProfileId, teacherProfileId),
      ),
    );
  return rows.map((r) => r.batchId);
}

/**
 * Lists examinations accessible to the user:
 * - Admin: all active examinations in their coaching center.
 * - Teacher: ONLY examinations belonging to batches assigned to that teacher.
 */
export async function listAccessibleExaminations(
  centerId: string,
  profileId: string,
  role: "admin" | "teacher",
): Promise<ExamListItem[]> {
  const db = getDb();

  const baseRows =
    role === "teacher"
      ? await (async () => {
          const batchIds = await getTeacherAssignedBatchIds(
            centerId,
            profileId,
          );
          if (batchIds.length === 0) {
            return [];
          }

          return db
            .select({
              id: schema.examinations.id,
              title: schema.examinations.title,
              examDate: schema.examinations.examDate,
              status: schema.examinations.status,
              classId: schema.examinations.classId,
              className: schema.classes.name,
              batchId: schema.examinations.batchId,
              batchName: schema.batches.name,
              publishedAt: schema.examinations.publishedAt,
            })
            .from(schema.examinations)
            .innerJoin(
              schema.classes,
              eq(schema.examinations.classId, schema.classes.id),
            )
            .leftJoin(
              schema.batches,
              eq(schema.examinations.batchId, schema.batches.id),
            )
            .where(
              and(
                eq(schema.examinations.centerId, centerId),
                inArray(schema.examinations.batchId, batchIds),
                isNull(schema.examinations.deletedAt),
              ),
            )
            .orderBy(
              desc(schema.examinations.examDate),
              desc(schema.examinations.createdAt),
            );
        })()
      : await db
          .select({
            id: schema.examinations.id,
            title: schema.examinations.title,
            examDate: schema.examinations.examDate,
            status: schema.examinations.status,
            classId: schema.examinations.classId,
            className: schema.classes.name,
            batchId: schema.examinations.batchId,
            batchName: schema.batches.name,
            publishedAt: schema.examinations.publishedAt,
          })
          .from(schema.examinations)
          .innerJoin(
            schema.classes,
            eq(schema.examinations.classId, schema.classes.id),
          )
          .leftJoin(
            schema.batches,
            eq(schema.examinations.batchId, schema.batches.id),
          )
          .where(
            and(
              eq(schema.examinations.centerId, centerId),
              isNull(schema.examinations.deletedAt),
            ),
          )
          .orderBy(
            desc(schema.examinations.examDate),
            desc(schema.examinations.createdAt),
          );

  if (baseRows.length === 0) {
    return [];
  }

  const subjectCounts = await db
    .select({
      examinationId: schema.examSubjects.examinationId,
      value: count(),
    })
    .from(schema.examSubjects)
    .where(
      and(
        eq(schema.examSubjects.centerId, centerId),
        inArray(
          schema.examSubjects.examinationId,
          baseRows.map((r) => r.id),
        ),
      ),
    )
    .groupBy(schema.examSubjects.examinationId);

  const countMap = new Map(
    subjectCounts.map((c) => [c.examinationId, c.value]),
  );

  return baseRows.map((row) => ({
    ...row,
    subjectCount: countMap.get(row.id) ?? 0,
  }));
}

/**
 * Verifies whether the user can access/manage a specific examination.
 */
export async function verifyExaminationAccess(
  centerId: string,
  profileId: string,
  role: "admin" | "teacher",
  examinationId: string,
): Promise<ExamListItem | null> {
  const exams = await listAccessibleExaminations(centerId, profileId, role);
  return exams.find((e) => e.id === examinationId) ?? null;
}

export interface ExamDetailData {
  exam: ExamListItem;
  subjects: Array<{
    examSubjectId: string;
    subjectId: string;
    subjectName: string;
    maxMarks: number;
    passMarks: number | null;
  }>;
  students: Array<{
    studentId: string;
    fullName: string;
    rollNumber: string;
    batchName: string;
  }>;
  resultsBySubjectAndStudent: Record<
    string,
    { obtainedMarks: string | null; isAbsent: boolean }
  >;
}

/**
 * Loads full examination detail including subjects, eligible students, and saved marks.
 */
export async function getExaminationDetail(
  centerId: string,
  profileId: string,
  role: "admin" | "teacher",
  examinationId: string,
): Promise<ExamDetailData | null> {
  const exam = await verifyExaminationAccess(
    centerId,
    profileId,
    role,
    examinationId,
  );
  if (!exam) return null;

  const db = getDb();

  const studentConditions = [
    eq(schema.students.centerId, centerId),
    eq(schema.students.classId, exam.classId),
    eq(schema.students.status, "active"),
    isNull(schema.students.deletedAt),
  ];
  if (exam.batchId) {
    studentConditions.push(eq(schema.students.batchId, exam.batchId));
  }

  const [subjectRows, studentRows, resultRows] = await Promise.all([
    db
      .select({
        examSubjectId: schema.examSubjects.id,
        subjectId: schema.subjects.id,
        subjectName: schema.subjects.name,
        maxMarks: schema.examSubjects.maxMarks,
        passMarks: schema.examSubjects.passMarks,
      })
      .from(schema.examSubjects)
      .innerJoin(
        schema.subjects,
        eq(schema.examSubjects.subjectId, schema.subjects.id),
      )
      .where(
        and(
          eq(schema.examSubjects.centerId, centerId),
          eq(schema.examSubjects.examinationId, exam.id),
        ),
      )
      .orderBy(asc(schema.subjects.name)),

    db
      .select({
        studentId: schema.students.id,
        fullName: schema.students.fullName,
        rollNumber: schema.students.rollNumber,
        batchName: schema.batches.name,
      })
      .from(schema.students)
      .innerJoin(schema.batches, eq(schema.students.batchId, schema.batches.id))
      .where(and(...studentConditions))
      .orderBy(asc(schema.students.rollNumber), asc(schema.students.fullName)),

    db
      .select({
        examSubjectId: schema.examResults.examSubjectId,
        studentId: schema.examResults.studentId,
        obtainedMarks: schema.examResults.obtainedMarks,
        isAbsent: schema.examResults.isAbsent,
      })
      .from(schema.examResults)
      .where(
        and(
          eq(schema.examResults.centerId, centerId),
          eq(schema.examResults.examinationId, exam.id),
          isNull(schema.examResults.deletedAt),
        ),
      ),
  ]);

  const resultsBySubjectAndStudent: Record<
    string,
    { obtainedMarks: string | null; isAbsent: boolean }
  > = {};

  for (const r of resultRows) {
    resultsBySubjectAndStudent[`${r.examSubjectId}:${r.studentId}`] = {
      obtainedMarks: r.obtainedMarks,
      isAbsent: r.isAbsent,
    };
  }

  return {
    exam,
    subjects: subjectRows,
    students: studentRows,
    resultsBySubjectAndStudent,
  };
}

/**
 * Lists recent teacher comments scoped by center (and by teacher if role is teacher).
 */
export async function listRecentTeacherComments(
  centerId: string,
  profileId: string,
  role: "admin" | "teacher",
  limit = 20,
) {
  const db = getDb();

  const conditions = [
    eq(schema.teacherComments.centerId, centerId),
    isNull(schema.teacherComments.deletedAt),
  ];

  if (role === "teacher") {
    conditions.push(eq(schema.teacherComments.teacherProfileId, profileId));
  }

  return db
    .select({
      id: schema.teacherComments.id,
      studentName: schema.students.fullName,
      rollNumber: schema.students.rollNumber,
      examTitle: schema.examinations.title,
      teacherName: schema.profiles.fullName,
      comment: schema.teacherComments.comment,
      isVisibleToGuardian: schema.teacherComments.isVisibleToGuardian,
      createdAt: schema.teacherComments.createdAt,
    })
    .from(schema.teacherComments)
    .innerJoin(
      schema.students,
      eq(schema.teacherComments.studentId, schema.students.id),
    )
    .innerJoin(
      schema.profiles,
      eq(schema.teacherComments.teacherProfileId, schema.profiles.id),
    )
    .leftJoin(
      schema.examinations,
      eq(schema.teacherComments.examinationId, schema.examinations.id),
    )
    .where(and(...conditions))
    .orderBy(desc(schema.teacherComments.createdAt))
    .limit(limit);
}

/**
 * Lists active students accessible to a teacher or admin for writing feedback comments.
 */
export async function listAccessibleStudentsForFeedback(
  centerId: string,
  profileId: string,
  role: "admin" | "teacher",
) {
  const db = getDb();

  const conditions = [
    eq(schema.students.centerId, centerId),
    eq(schema.students.status, "active"),
    isNull(schema.students.deletedAt),
  ];

  if (role === "teacher") {
    const batchIds = await getTeacherAssignedBatchIds(centerId, profileId);
    if (batchIds.length === 0) return [];
    conditions.push(inArray(schema.students.batchId, batchIds));
  }

  return db
    .select({
      id: schema.students.id,
      fullName: schema.students.fullName,
      rollNumber: schema.students.rollNumber,
      batchName: schema.batches.name,
    })
    .from(schema.students)
    .innerJoin(schema.batches, eq(schema.students.batchId, schema.batches.id))
    .where(and(...conditions))
    .orderBy(asc(schema.batches.name), asc(schema.students.rollNumber));
}
