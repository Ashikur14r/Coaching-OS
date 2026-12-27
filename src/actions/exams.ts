"use server";

import { and, eq, inArray, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, schema } from "@/db";
import { requireRole } from "@/lib/auth/guards";
import { toBanglaDigits } from "@/lib/bangla";
import { parseAndValidateMark } from "@/lib/exams/scoring";
import {
  addExamSubjectSchema,
  createExaminationSchema,
  createTeacherCommentSchema,
  saveExamMarksSchema,
} from "@/lib/exams/validation";
import { verifyBatchAccess } from "@/services/attendance";
import { verifyExaminationAccess } from "@/services/exams";

export interface ExamActionState {
  success?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

function extractFieldErrors(
  issues: Array<{ path: (string | number)[]; message: string }>,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}

function revalidateExamPaths(): void {
  revalidatePath("/admin/exams");
  revalidatePath("/teacher/exams");
  revalidatePath("/guardian");
  revalidatePath("/guardian/exams");
  revalidatePath("/guardian/reports");
}

/* ============================================================================
 * 1. Create Examination (Draft by default — hidden from guardians until published)
 * ========================================================================== */
export async function createExaminationAction(
  _prev: ExamActionState,
  formData: FormData,
): Promise<ExamActionState> {
  const { user, membership } = await requireRole(["admin", "teacher"]);
  const role = membership.role === "admin" ? "admin" : "teacher";

  const parsed = createExaminationSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    subjectName: String(formData.get("subjectName") ?? ""),
    maxMarks: String(formData.get("maxMarks") ?? ""),
    passMarks: String(formData.get("passMarks") ?? ""),
    examDate: String(formData.get("examDate") ?? ""),
    classId: String(formData.get("classId") ?? ""),
    batchId: String(formData.get("batchId") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
  }

  const db = getDb();

  // Security: Teachers MUST specify an assigned batchId (cannot create unrestricted center/class-wide exams)
  if (role === "teacher") {
    if (!parsed.data.batchId) {
      return {
        fieldErrors: {
          batchId: "শিক্ষক হিসেবে আপনার নির্ধারিত একটি ব্যাচ নির্বাচন করুন",
        },
      };
    }

    const allowedBatch = await verifyBatchAccess(
      membership.centerId,
      user.profileId,
      "teacher",
      parsed.data.batchId,
    );
    if (!allowedBatch) {
      return { error: "এই ব্যাচে পরীক্ষা তৈরি করার অনুমতি আপনার নেই।" };
    }
  }

  // Verify class belongs to this center
  const [validClass] = await db
    .select({ id: schema.classes.id })
    .from(schema.classes)
    .where(
      and(
        eq(schema.classes.id, parsed.data.classId),
        eq(schema.classes.centerId, membership.centerId),
        isNull(schema.classes.deletedAt),
      ),
    )
    .limit(1);

  if (!validClass) {
    return { error: "নির্বাচিত শ্রেণিটি পাওয়া যায়নি।" };
  }

  // If batchId is provided, verify batch belongs to this center and selected class
  if (parsed.data.batchId) {
    const [validBatch] = await db
      .select({ id: schema.batches.id, classId: schema.batches.classId })
      .from(schema.batches)
      .where(
        and(
          eq(schema.batches.id, parsed.data.batchId),
          eq(schema.batches.centerId, membership.centerId),
          isNull(schema.batches.deletedAt),
        ),
      )
      .limit(1);

    if (!validBatch || validBatch.classId !== parsed.data.classId) {
      return { error: "নির্বাচিত ব্যাচ ও শ্রেণি সঠিক নয়।" };
    }
  }

  await db.transaction(async (tx) => {
    const [exam] = await tx
      .insert(schema.examinations)
      .values({
        centerId: membership.centerId,
        classId: parsed.data.classId,
        batchId: parsed.data.batchId,
        title: parsed.data.title,
        examDate: parsed.data.examDate,
        status: "draft",
        createdBy: user.profileId,
      })
      .returning({ id: schema.examinations.id });

    if (!exam) {
      throw new Error("Failed to create examination");
    }

    let [subject] = await tx
      .select({ id: schema.subjects.id })
      .from(schema.subjects)
      .where(
        and(
          eq(schema.subjects.centerId, membership.centerId),
          eq(schema.subjects.name, parsed.data.subjectName),
          isNull(schema.subjects.deletedAt),
        ),
      )
      .limit(1);

    if (!subject) {
      const [createdSubject] = await tx
        .insert(schema.subjects)
        .values({
          centerId: membership.centerId,
          name: parsed.data.subjectName,
        })
        .returning({ id: schema.subjects.id });
      subject = createdSubject;
    }

    if (!subject) {
      throw new Error("Failed to resolve subject");
    }

    await tx.insert(schema.examSubjects).values({
      centerId: membership.centerId,
      examinationId: exam.id,
      subjectId: subject.id,
      maxMarks: parsed.data.maxMarks,
      passMarks: parsed.data.passMarks,
    });
  });

  revalidateExamPaths();
  return { success: "পরীক্ষা ও বিষয় তৈরি হয়েছে ✓ এখন নম্বর দিন।" };
}

/* ============================================================================
 * 2. Add Subject to Examination
 * ========================================================================== */
export async function addExamSubjectAction(
  _prev: ExamActionState,
  formData: FormData,
): Promise<ExamActionState> {
  const { user, membership } = await requireRole(["admin", "teacher"]);
  const role = membership.role === "admin" ? "admin" : "teacher";

  const parsed = addExamSubjectSchema.safeParse({
    examinationId: String(formData.get("examinationId") ?? ""),
    subjectName: String(formData.get("subjectName") ?? ""),
    maxMarks: String(formData.get("maxMarks") ?? ""),
    passMarks: String(formData.get("passMarks") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
  }

  const exam = await verifyExaminationAccess(
    membership.centerId,
    user.profileId,
    role,
    parsed.data.examinationId,
  );
  if (!exam) {
    return { error: "এই পরীক্ষায় বিষয় যুক্ত করার অনুমতি আপনার নেই।" };
  }

  const db = getDb();

  const duplicateResult = await db.transaction(async (tx) => {
    // Reuse existing center subject or create a new one
    let [subject] = await tx
      .select({ id: schema.subjects.id })
      .from(schema.subjects)
      .where(
        and(
          eq(schema.subjects.centerId, membership.centerId),
          eq(schema.subjects.name, parsed.data.subjectName),
          isNull(schema.subjects.deletedAt),
        ),
      )
      .limit(1);

    if (!subject) {
      const [created] = await tx
        .insert(schema.subjects)
        .values({
          centerId: membership.centerId,
          name: parsed.data.subjectName,
        })
        .returning({ id: schema.subjects.id });
      subject = created;
    }

    if (!subject) {
      throw new Error("Failed to resolve subject");
    }

    const existingLink = await tx
      .select({ id: schema.examSubjects.id })
      .from(schema.examSubjects)
      .where(
        and(
          eq(schema.examSubjects.examinationId, exam.id),
          eq(schema.examSubjects.subjectId, subject.id),
        ),
      )
      .limit(1);

    if (existingLink.length > 0) {
      return "duplicate";
    }

    await tx.insert(schema.examSubjects).values({
      centerId: membership.centerId,
      examinationId: exam.id,
      subjectId: subject.id,
      maxMarks: parsed.data.maxMarks,
      passMarks: parsed.data.passMarks,
    });

    return "ok";
  });

  if (duplicateResult === "duplicate") {
    return { error: "এই বিষয়টি ইতিমধ্যে এই পরীক্ষায় যুক্ত আছে।" };
  }

  revalidateExamPaths();
  return { success: `"${parsed.data.subjectName}" বিষয় যুক্ত হয়েছে ✓` };
}

/* ============================================================================
 * 3. Save / Update Student Marks (Atomic Transaction + Strict Bounds Check)
 * ========================================================================== */
export async function saveExamMarksAction(
  _prev: ExamActionState,
  formData: FormData,
): Promise<ExamActionState> {
  const { user, membership } = await requireRole(["admin", "teacher"]);
  const role = membership.role === "admin" ? "admin" : "teacher";

  const rawEntries = formData.get("entries");
  let entries: unknown = [];
  if (typeof rawEntries === "string") {
    try {
      entries = JSON.parse(rawEntries);
    } catch {
      return { error: "নম্বরের তথ্য পড়া যায়নি। আবার চেষ্টা করুন।" };
    }
  }

  const parsed = saveExamMarksSchema.safeParse({
    examinationId: String(formData.get("examinationId") ?? ""),
    examSubjectId: String(formData.get("examSubjectId") ?? ""),
    entries,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "নম্বরের তথ্য সঠিক নয়।" };
  }

  const exam = await verifyExaminationAccess(
    membership.centerId,
    user.profileId,
    role,
    parsed.data.examinationId,
  );
  if (!exam) {
    return { error: "এই পরীক্ষার নম্বর দেওয়ার অনুমতি আপনার নেই।" };
  }

  const db = getDb();

  // Fetch authoritative examSubject from DB to enforce maxMarks & center ownership
  const [examSubject] = await db
    .select({
      id: schema.examSubjects.id,
      maxMarks: schema.examSubjects.maxMarks,
    })
    .from(schema.examSubjects)
    .where(
      and(
        eq(schema.examSubjects.id, parsed.data.examSubjectId),
        eq(schema.examSubjects.examinationId, exam.id),
        eq(schema.examSubjects.centerId, membership.centerId),
      ),
    )
    .limit(1);

  if (!examSubject) {
    return { error: "নির্বাচিত বিষয়টি এই পরীক্ষায় পাওয়া যায়নি।" };
  }

  // Verify every studentId belongs to this center and matches the exam's class/batch
  const submittedIds = parsed.data.entries.map((e) => e.studentId);
  const studentConditions = [
    eq(schema.students.centerId, membership.centerId),
    eq(schema.students.classId, exam.classId),
    inArray(schema.students.id, submittedIds),
    isNull(schema.students.deletedAt),
  ];
  if (exam.batchId) {
    studentConditions.push(eq(schema.students.batchId, exam.batchId));
  }

  const validStudents = await db
    .select({ id: schema.students.id })
    .from(schema.students)
    .where(and(...studentConditions));

  const validIdSet = new Set(validStudents.map((s) => s.id));

  // Validate all marks strictly against examSubject.maxMarks before writing
  const validatedRows: Array<{
    studentId: string;
    obtainedMarks: string | null;
    isAbsent: boolean;
  }> = [];

  for (const entry of parsed.data.entries) {
    if (!validIdSet.has(entry.studentId)) continue;

    const markCheck = parseAndValidateMark(
      entry.rawMarks,
      entry.isAbsent,
      examSubject.maxMarks,
    );
    if (!markCheck.valid) {
      return { error: markCheck.error ?? "নম্বর সঠিক নয়।" };
    }

    // Skip completely empty non-absent rows (pending marks)
    if (!entry.isAbsent && markCheck.value === null) {
      continue;
    }

    validatedRows.push({
      studentId: entry.studentId,
      obtainedMarks: markCheck.value,
      isAbsent: entry.isAbsent,
    });
  }

  if (validatedRows.length === 0) {
    return { error: "সংরক্ষণ করার জন্য কমপক্ষে একজন শিক্ষার্থীর নম্বর দিন।" };
  }

  const serverNow = new Date();

  await db.transaction(async (tx) => {
    for (const row of validatedRows) {
      await tx
        .insert(schema.examResults)
        .values({
          centerId: membership.centerId,
          examinationId: exam.id,
          examSubjectId: examSubject.id,
          studentId: row.studentId,
          obtainedMarks: row.obtainedMarks,
          isAbsent: row.isAbsent,
          createdBy: user.profileId,
          createdAt: serverNow,
          updatedBy: user.profileId,
          updatedAt: serverNow,
        })
        .onConflictDoUpdate({
          target: [
            schema.examResults.examSubjectId,
            schema.examResults.studentId,
          ],
          set: {
            obtainedMarks: row.obtainedMarks,
            isAbsent: row.isAbsent,
            updatedBy: user.profileId,
            updatedAt: serverNow,
            deletedAt: null,
          },
        });
    }
  });

  revalidateExamPaths();
  const baseMsg = `নম্বর সংরক্ষণ হয়েছে (${toBanglaDigits(validatedRows.length)} জন) ✓`;
  return {
    success:
      exam.status === "draft"
        ? `${baseMsg} — অভিভাবকদের দেখাতে ওপরের 'ফলাফল প্রকাশ করুন' বাটনে চাপ দিন।`
        : baseMsg,
  };
}

/* ============================================================================
 * 4. Publish / Unpublish Examination Results
 * ========================================================================== */
export async function toggleExamPublishAction(
  formData: FormData,
): Promise<void> {
  const { user, membership } = await requireRole(["admin", "teacher"]);
  const role = membership.role === "admin" ? "admin" : "teacher";

  const examinationId = String(formData.get("examinationId") ?? "");
  const nextStatus =
    String(formData.get("nextStatus") ?? "") === "published"
      ? "published"
      : "draft";

  if (!examinationId) return;

  const exam = await verifyExaminationAccess(
    membership.centerId,
    user.profileId,
    role,
    examinationId,
  );
  if (!exam) return;

  const db = getDb();

  // Prevent accidentally publishing an exam that has zero subjects
  if (nextStatus === "published") {
    const existingSubjects = await db
      .select({ id: schema.examSubjects.id })
      .from(schema.examSubjects)
      .where(
        and(
          eq(schema.examSubjects.examinationId, exam.id),
          eq(schema.examSubjects.centerId, membership.centerId),
        ),
      )
      .limit(1);

    if (existingSubjects.length === 0) {
      return;
    }
  }

  const serverNow = new Date();

  await db
    .update(schema.examinations)
    .set({
      status: nextStatus,
      publishedAt: nextStatus === "published" ? serverNow : null,
      publishedBy: nextStatus === "published" ? user.profileId : null,
      updatedAt: serverNow,
    })
    .where(
      and(
        eq(schema.examinations.id, exam.id),
        eq(schema.examinations.centerId, membership.centerId),
      ),
    );

  revalidateExamPaths();
}

/* ============================================================================
 * 5. Soft Delete Examination (Never Hard-Delete)
 * ========================================================================== */
export async function softDeleteExaminationAction(
  formData: FormData,
): Promise<void> {
  const { membership } = await requireRole(["admin"]);
  const examinationId = String(formData.get("examinationId") ?? "");
  if (!examinationId) return;

  const db = getDb();
  await db
    .update(schema.examinations)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(schema.examinations.id, examinationId),
        eq(schema.examinations.centerId, membership.centerId),
      ),
    );

  revalidateExamPaths();
}

/* ============================================================================
 * 6. Teacher Feedback Comments
 * ========================================================================== */
export async function createTeacherCommentAction(
  _prev: ExamActionState,
  formData: FormData,
): Promise<ExamActionState> {
  const { user, membership } = await requireRole(["admin", "teacher"]);
  const role = membership.role === "admin" ? "admin" : "teacher";

  const parsed = createTeacherCommentSchema.safeParse({
    studentId: String(formData.get("studentId") ?? ""),
    examinationId: String(formData.get("examinationId") ?? ""),
    comment: String(formData.get("comment") ?? ""),
    isVisibleToGuardian: formData.get("isVisibleToGuardian") === "true",
  });

  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
  }

  const db = getDb();

  // Verify student belongs to this center
  const [student] = await db
    .select({ id: schema.students.id, batchId: schema.students.batchId })
    .from(schema.students)
    .where(
      and(
        eq(schema.students.id, parsed.data.studentId),
        eq(schema.students.centerId, membership.centerId),
        isNull(schema.students.deletedAt),
      ),
    )
    .limit(1);

  if (!student) {
    return { error: "নির্বাচিত শিক্ষার্থী পাওয়া যায়নি।" };
  }

  // If teacher, verify student is in teacher's assigned batch
  if (role === "teacher") {
    const allowedBatch = await verifyBatchAccess(
      membership.centerId,
      user.profileId,
      "teacher",
      student.batchId,
    );
    if (!allowedBatch) {
      return { error: "এই শিক্ষার্থীর জন্য মন্তব্য দেওয়ার অনুমতি আপনার নেই।" };
    }
  }

  // If examinationId provided, verify it belongs to this center
  if (parsed.data.examinationId) {
    const exam = await verifyExaminationAccess(
      membership.centerId,
      user.profileId,
      role,
      parsed.data.examinationId,
    );
    if (!exam) {
      return { error: "নির্বাচিত পরীক্ষাটি পাওয়া যায়নি।" };
    }
  }

  await db.insert(schema.teacherComments).values({
    centerId: membership.centerId,
    studentId: student.id,
    examinationId: parsed.data.examinationId,
    teacherProfileId: user.profileId,
    comment: parsed.data.comment,
    isVisibleToGuardian: parsed.data.isVisibleToGuardian,
  });

  revalidateExamPaths();
  return { success: "শিক্ষকের মন্তব্য সংরক্ষণ হয়েছে ✓" };
}
