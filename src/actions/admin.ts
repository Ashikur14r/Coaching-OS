"use server";

import { randomBytes } from "crypto";
import { and, eq, isNull, ne, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, schema } from "@/db";
import { requireRole } from "@/lib/auth/guards";
import { hashPassword } from "@/lib/auth/password";
import type { LoginShareInfo } from "@/lib/admin/login-copy";
import {
  assignTeacherBatchSchema,
  createBatchSchema,
  createClassSchema,
  createGuardianSchema,
  createStudentSchema,
  createTeacherSchema,
  linkExistingGuardianSchema,
  updateCenterProfileSchema,
  updateStudentSchema,
} from "@/lib/admin/validation";

export interface AdminActionState {
  success?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
  createdLogin?: LoginShareInfo;
}

function getLoginUrl(): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${base.replace(/\/+$/, "")}/login`;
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

/* ============================================================================
 * 1. Center Profile
 * ========================================================================== */
export async function updateCenterProfileAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { membership } = await requireRole(["admin"]);

  const parsed = updateCenterProfileSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    address: String(formData.get("address") ?? ""),
    phone: String(formData.get("phone") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
  }

  const db = getDb();
  await db
    .update(schema.coachingCenters)
    .set({
      name: parsed.data.name,
      address: parsed.data.address,
      phone: parsed.data.phone,
      updatedAt: new Date(),
    })
    .where(eq(schema.coachingCenters.id, membership.centerId));

  revalidatePath("/admin");
  revalidatePath("/admin/settings");
  return { success: "সেন্টারের তথ্য সংরক্ষণ হয়েছে ✓" };
}

/* ============================================================================
 * 2. Classes & Batches
 * ========================================================================== */
export async function createClassAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { membership } = await requireRole(["admin"]);

  const parsed = createClassSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    displayOrder: String(formData.get("displayOrder") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
  }

  const db = getDb();
  const existing = await db
    .select({ id: schema.classes.id })
    .from(schema.classes)
    .where(
      and(
        eq(schema.classes.centerId, membership.centerId),
        eq(schema.classes.name, parsed.data.name),
        isNull(schema.classes.deletedAt),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    return { error: "এই নামের শ্রেণি আগেই তৈরি করা আছে।" };
  }

  await db.insert(schema.classes).values({
    centerId: membership.centerId,
    name: parsed.data.name,
    displayOrder: parsed.data.displayOrder,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/students");
  return { success: "নতুন শ্রেণি যোগ হয়েছে ✓" };
}

export async function deleteClassAction(formData: FormData): Promise<void> {
  const { membership } = await requireRole(["admin"]);
  const classId = String(formData.get("classId") ?? "");
  if (!classId) return;

  const db = getDb();

  // Safety guard: do not soft-delete a class while active students are enrolled in it
  const [enrolledStudent] = await db
    .select({ id: schema.students.id })
    .from(schema.students)
    .where(
      and(
        eq(schema.students.centerId, membership.centerId),
        eq(schema.students.classId, classId),
        isNull(schema.students.deletedAt),
      ),
    )
    .limit(1);

  if (enrolledStudent) return;

  await db
    .update(schema.classes)
    .set({ deletedAt: new Date(), isActive: false, updatedAt: new Date() })
    .where(
      and(
        eq(schema.classes.id, classId),
        eq(schema.classes.centerId, membership.centerId),
      ),
    );

  revalidatePath("/admin");
  revalidatePath("/admin/settings");
}

export async function createBatchAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { membership } = await requireRole(["admin"]);

  const parsed = createBatchSchema.safeParse({
    classId: String(formData.get("classId") ?? ""),
    name: String(formData.get("name") ?? ""),
    defaultStartTime: String(formData.get("defaultStartTime") ?? ""),
    defaultEndTime: String(formData.get("defaultEndTime") ?? ""),
    scheduleNote: String(formData.get("scheduleNote") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
  }

  const db = getDb();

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

  const duplicate = await db
    .select({ id: schema.batches.id })
    .from(schema.batches)
    .where(
      and(
        eq(schema.batches.centerId, membership.centerId),
        eq(schema.batches.classId, parsed.data.classId),
        eq(schema.batches.name, parsed.data.name),
        isNull(schema.batches.deletedAt),
      ),
    )
    .limit(1);

  if (duplicate.length > 0) {
    return { error: "এই শ্রেণিতে একই নামের ব্যাচ আগেই আছে।" };
  }

  await db.insert(schema.batches).values({
    centerId: membership.centerId,
    classId: parsed.data.classId,
    name: parsed.data.name,
    defaultStartTime: parsed.data.defaultStartTime,
    defaultEndTime: parsed.data.defaultEndTime,
    scheduleNote: parsed.data.scheduleNote,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/teachers");
  revalidatePath("/admin/students");
  return { success: "নতুন ব্যাচ তৈরি হয়েছে ✓" };
}

export async function deleteBatchAction(formData: FormData): Promise<void> {
  const { membership } = await requireRole(["admin"]);
  const batchId = String(formData.get("batchId") ?? "");
  if (!batchId) return;

  const db = getDb();

  // Safety guard: do not soft-delete a batch while active students are enrolled in it
  const [enrolledStudent] = await db
    .select({ id: schema.students.id })
    .from(schema.students)
    .where(
      and(
        eq(schema.students.centerId, membership.centerId),
        eq(schema.students.batchId, batchId),
        isNull(schema.students.deletedAt),
      ),
    )
    .limit(1);

  if (enrolledStudent) return;

  await db
    .update(schema.batches)
    .set({ deletedAt: new Date(), isActive: false, updatedAt: new Date() })
    .where(
      and(
        eq(schema.batches.id, batchId),
        eq(schema.batches.centerId, membership.centerId),
      ),
    );

  revalidatePath("/admin");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/teachers");
}

/* ============================================================================
 * 3. Teachers & Batch Assignments
 * ========================================================================== */
export async function createTeacherAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { membership } = await requireRole(["admin"]);

  const parsed = createTeacherSchema.safeParse({
    fullName: String(formData.get("fullName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    email: String(formData.get("email") ?? ""),
    initialPassword: String(formData.get("initialPassword") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
  }

  const db = getDb();

  const existing = await db
    .select({ id: schema.profiles.id })
    .from(schema.profiles)
    .where(
      parsed.data.email
        ? or(
            eq(schema.profiles.phone, parsed.data.phone),
            eq(schema.profiles.email, parsed.data.email),
          )
        : eq(schema.profiles.phone, parsed.data.phone),
    )
    .limit(1);

  if (existing.length > 0) {
    return {
      error: "এই মোবাইল নম্বর বা ইমেইল দিয়ে আগেই একটি অ্যাকাউন্ট তৈরি করা আছে।",
    };
  }

  const passwordHash = await hashPassword(parsed.data.initialPassword);

  await db.transaction(async (tx) => {
    const [profile] = await tx
      .insert(schema.profiles)
      .values({
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email ?? null,
        passwordHash,
        mustChangePassword: false,
        isActive: true,
      })
      .returning({ id: schema.profiles.id });

    if (!profile) {
      throw new Error("Failed to insert teacher profile");
    }

    await tx.insert(schema.centerMembers).values({
      centerId: membership.centerId,
      profileId: profile.id,
      role: "teacher",
      isActive: true,
    });
  });

  revalidatePath("/admin");
  revalidatePath("/admin/teachers");

  return {
    success: "শিক্ষক অ্যাকাউন্ট তৈরি হয়েছে ✓",
    createdLogin: {
      centerName: membership.centerName,
      role: "teacher",
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      email: parsed.data.email ?? null,
      initialPassword: parsed.data.initialPassword,
      loginUrl: getLoginUrl(),
    },
  };
}

export async function toggleTeacherStatusAction(
  formData: FormData,
): Promise<void> {
  const { membership } = await requireRole(["admin"]);
  const memberId = String(formData.get("memberId") ?? "");
  const nextActive = String(formData.get("nextActive") ?? "") === "true";

  if (!memberId) return;

  const db = getDb();
  await db
    .update(schema.centerMembers)
    .set({ isActive: nextActive, updatedAt: new Date() })
    .where(
      and(
        eq(schema.centerMembers.id, memberId),
        eq(schema.centerMembers.centerId, membership.centerId),
        eq(schema.centerMembers.role, "teacher"),
      ),
    );

  revalidatePath("/admin");
  revalidatePath("/admin/teachers");
}

export async function assignTeacherBatchAction(
  formData: FormData,
): Promise<void> {
  const { user, membership } = await requireRole(["admin"]);

  const parsed = assignTeacherBatchSchema.safeParse({
    teacherProfileId: String(formData.get("teacherProfileId") ?? ""),
    batchId: String(formData.get("batchId") ?? ""),
  });
  if (!parsed.success) return;

  const db = getDb();

  // Verify both teacher and batch belong to this center
  const [[validTeacher], [validBatch]] = await Promise.all([
    db
      .select({ id: schema.centerMembers.id })
      .from(schema.centerMembers)
      .where(
        and(
          eq(schema.centerMembers.centerId, membership.centerId),
          eq(schema.centerMembers.profileId, parsed.data.teacherProfileId),
          eq(schema.centerMembers.role, "teacher"),
        ),
      )
      .limit(1),
    db
      .select({ id: schema.batches.id })
      .from(schema.batches)
      .where(
        and(
          eq(schema.batches.id, parsed.data.batchId),
          eq(schema.batches.centerId, membership.centerId),
          isNull(schema.batches.deletedAt),
        ),
      )
      .limit(1),
  ]);

  if (!validTeacher || !validBatch) return;

  await db
    .insert(schema.teacherBatchAssignments)
    .values({
      centerId: membership.centerId,
      teacherProfileId: parsed.data.teacherProfileId,
      batchId: parsed.data.batchId,
      assignedBy: user.profileId,
    })
    .onConflictDoNothing();

  revalidatePath("/admin/teachers");
}

export async function unassignTeacherBatchAction(
  formData: FormData,
): Promise<void> {
  const { membership } = await requireRole(["admin"]);
  const assignmentId = String(formData.get("assignmentId") ?? "");
  if (!assignmentId) return;

  const db = getDb();
  await db
    .delete(schema.teacherBatchAssignments)
    .where(
      and(
        eq(schema.teacherBatchAssignments.id, assignmentId),
        eq(schema.teacherBatchAssignments.centerId, membership.centerId),
      ),
    );

  revalidatePath("/admin/teachers");
}

/* ============================================================================
 * 4. Students
 * ========================================================================== */
export async function createStudentAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { user, membership } = await requireRole(["admin"]);

  const parsed = createStudentSchema.safeParse({
    fullName: String(formData.get("fullName") ?? ""),
    rollNumber: String(formData.get("rollNumber") ?? ""),
    classId: String(formData.get("classId") ?? ""),
    batchId: String(formData.get("batchId") ?? ""),
    admissionDate: String(formData.get("admissionDate") ?? ""),
    monthlyFee: String(formData.get("monthlyFee") ?? ""),
    status: String(formData.get("status") ?? "active"),
    gender: String(formData.get("gender") ?? ""),
    schoolName: String(formData.get("schoolName") ?? ""),
    studentPhone: String(formData.get("studentPhone") ?? ""),
    address: String(formData.get("address") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
  }

  const db = getDb();

  // Verify batch belongs to this center and selected class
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
    return { error: "নির্বাচিত শ্রেণি ও ব্যাচ সঠিক নয়।" };
  }

  const duplicateRoll = await db
    .select({ id: schema.students.id })
    .from(schema.students)
    .where(
      and(
        eq(schema.students.centerId, membership.centerId),
        eq(schema.students.batchId, parsed.data.batchId),
        eq(schema.students.rollNumber, parsed.data.rollNumber),
        isNull(schema.students.deletedAt),
      ),
    )
    .limit(1);

  if (duplicateRoll.length > 0) {
    return {
      fieldErrors: {
        rollNumber: "এই ব্যাচে একই রোল নম্বরের শিক্ষার্থী আগেই আছে।",
      },
    };
  }

  await db.insert(schema.students).values({
    centerId: membership.centerId,
    classId: parsed.data.classId,
    batchId: parsed.data.batchId,
    fullName: parsed.data.fullName,
    rollNumber: parsed.data.rollNumber,
    admissionDate: parsed.data.admissionDate,
    monthlyFee: parsed.data.monthlyFee,
    status: parsed.data.status,
    gender: parsed.data.gender,
    schoolName: parsed.data.schoolName,
    studentPhone: parsed.data.studentPhone,
    address: parsed.data.address,
    notes: parsed.data.notes,
    createdBy: user.profileId,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/students");
  revalidatePath("/admin/guardians");
  revalidatePath("/admin/fees");
  return { success: "নতুন শিক্ষার্থী নিবন্ধিত হয়েছে ✓" };
}

export async function toggleStudentStatusAction(
  formData: FormData,
): Promise<void> {
  const { membership } = await requireRole(["admin"]);
  const studentId = String(formData.get("studentId") ?? "");
  const nextStatus =
    String(formData.get("nextStatus") ?? "") === "active"
      ? "active"
      : "inactive";

  if (!studentId) return;

  const db = getDb();
  await db
    .update(schema.students)
    .set({ status: nextStatus, updatedAt: new Date() })
    .where(
      and(
        eq(schema.students.id, studentId),
        eq(schema.students.centerId, membership.centerId),
        isNull(schema.students.deletedAt),
      ),
    );

  revalidatePath("/admin");
  revalidatePath("/admin/students");
}

export async function softDeleteStudentAction(
  formData: FormData,
): Promise<void> {
  const { membership } = await requireRole(["admin"]);
  const studentId = String(formData.get("studentId") ?? "");
  if (!studentId) return;

  const db = getDb();
  await db
    .update(schema.students)
    .set({
      deletedAt: new Date(),
      status: "inactive",
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(schema.students.id, studentId),
        eq(schema.students.centerId, membership.centerId),
      ),
    );

  revalidatePath("/admin");
  revalidatePath("/admin/students");
  revalidatePath("/admin/guardians");
}

/* ============================================================================
 * 5. Guardians & Student-Guardian Linking
 * ========================================================================== */
export async function createAndLinkGuardianAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { membership } = await requireRole(["admin"]);

  const parsed = createGuardianSchema.safeParse({
    fullName: String(formData.get("fullName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    email: String(formData.get("email") ?? ""),
    initialPassword: String(formData.get("initialPassword") ?? ""),
    studentId: String(formData.get("studentId") ?? ""),
    relationship: String(formData.get("relationship") ?? "অভিভাবক"),
  });

  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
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
    return { error: "নির্বাচিত শিক্ষার্থী পাওয়া যায়নি।" };
  }

  const existing = await db
    .select({ id: schema.profiles.id })
    .from(schema.profiles)
    .where(
      parsed.data.email
        ? or(
            eq(schema.profiles.phone, parsed.data.phone),
            eq(schema.profiles.email, parsed.data.email),
          )
        : eq(schema.profiles.phone, parsed.data.phone),
    )
    .limit(1);

  if (existing.length > 0) {
    return {
      error:
        "এই মোবাইল নম্বর বা ইমেইলে আগেই অ্যাকাউন্ট আছে। নিচ থেকে বিদ্যমান অভিভাবককে যুক্ত করুন।",
    };
  }

  const passwordHash = await hashPassword(parsed.data.initialPassword);

  await db.transaction(async (tx) => {
    const [profile] = await tx
      .insert(schema.profiles)
      .values({
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email ?? null,
        passwordHash,
        mustChangePassword: false,
        isActive: true,
      })
      .returning({ id: schema.profiles.id });

    if (!profile) {
      throw new Error("Failed to insert guardian profile");
    }

    await tx.insert(schema.centerMembers).values({
      centerId: membership.centerId,
      profileId: profile.id,
      role: "guardian",
      isActive: true,
    });

    const [guardian] = await tx
      .insert(schema.guardians)
      .values({
        centerId: membership.centerId,
        profileId: profile.id,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email ?? null,
      })
      .returning({ id: schema.guardians.id });

    if (!guardian) {
      throw new Error("Failed to insert guardian record");
    }

    await tx.insert(schema.studentGuardians).values({
      centerId: membership.centerId,
      studentId: parsed.data.studentId,
      guardianId: guardian.id,
      relationship: parsed.data.relationship,
      isPrimary: true,
    });
  });

  revalidatePath("/admin");
  revalidatePath("/admin/guardians");
  revalidatePath("/admin/students");

  return {
    success: "অভিভাবক অ্যাকাউন্ট তৈরি ও শিক্ষার্থীর সাথে যুক্ত হয়েছে ✓",
    createdLogin: {
      centerName: membership.centerName,
      role: "guardian",
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      email: parsed.data.email ?? null,
      initialPassword: parsed.data.initialPassword,
      loginUrl: getLoginUrl(),
    },
  };
}

export async function linkExistingGuardianAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { membership } = await requireRole(["admin"]);

  const parsed = linkExistingGuardianSchema.safeParse({
    guardianId: String(formData.get("guardianId") ?? ""),
    studentId: String(formData.get("studentId") ?? ""),
    relationship: String(formData.get("relationship") ?? "অভিভাবক"),
  });

  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
  }

  const db = getDb();

  const [[validGuardian], [validStudent]] = await Promise.all([
    db
      .select({ id: schema.guardians.id })
      .from(schema.guardians)
      .where(
        and(
          eq(schema.guardians.id, parsed.data.guardianId),
          eq(schema.guardians.centerId, membership.centerId),
          isNull(schema.guardians.deletedAt),
        ),
      )
      .limit(1),
    db
      .select({ id: schema.students.id })
      .from(schema.students)
      .where(
        and(
          eq(schema.students.id, parsed.data.studentId),
          eq(schema.students.centerId, membership.centerId),
          isNull(schema.students.deletedAt),
        ),
      )
      .limit(1),
  ]);

  if (!validGuardian || !validStudent) {
    return { error: "অভিভাবক বা শিক্ষার্থী পাওয়া যায়নি।" };
  }

  await db
    .insert(schema.studentGuardians)
    .values({
      centerId: membership.centerId,
      studentId: parsed.data.studentId,
      guardianId: parsed.data.guardianId,
      relationship: parsed.data.relationship,
      isPrimary: false,
    })
    .onConflictDoNothing();

  revalidatePath("/admin/guardians");
  revalidatePath("/admin/students");
  return { success: "অভিভাবক শিক্ষার্থীর সাথে যুক্ত হয়েছে ✓" };
}

export async function unlinkGuardianAction(formData: FormData): Promise<void> {
  const { membership } = await requireRole(["admin"]);
  const linkId = String(formData.get("linkId") ?? "");
  if (!linkId) return;

  const db = getDb();
  await db
    .delete(schema.studentGuardians)
    .where(
      and(
        eq(schema.studentGuardians.id, linkId),
        eq(schema.studentGuardians.centerId, membership.centerId),
      ),
    );

  revalidatePath("/admin/guardians");
  revalidatePath("/admin/students");
}

/* ============================================================================
 * 6. Update Student Info (Name, Roll, Batch, School)
 * ========================================================================== */
export async function updateStudentAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { membership } = await requireRole(["admin"]);

  const parsed = updateStudentSchema.safeParse({
    studentId: String(formData.get("studentId") ?? ""),
    fullName: String(formData.get("fullName") ?? ""),
    rollNumber: String(formData.get("rollNumber") ?? ""),
    batchId: String(formData.get("batchId") ?? ""),
    monthlyFee: String(formData.get("monthlyFee") ?? ""),
    schoolName: String(formData.get("schoolName") ?? ""),
  });

  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
  }

  const db = getDb();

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

  if (!validBatch) {
    return { error: "নির্বাচিত ব্যাচটি পাওয়া যায়নি।" };
  }

  const duplicateRoll = await db
    .select({ id: schema.students.id })
    .from(schema.students)
    .where(
      and(
        eq(schema.students.centerId, membership.centerId),
        eq(schema.students.batchId, validBatch.id),
        eq(schema.students.rollNumber, parsed.data.rollNumber),
        ne(schema.students.id, parsed.data.studentId),
        isNull(schema.students.deletedAt),
      ),
    )
    .limit(1);

  if (duplicateRoll.length > 0) {
    return {
      fieldErrors: {
        rollNumber: "এই ব্যাচে একই রোল নম্বরের আরেকজন শিক্ষার্থী আছে।",
      },
    };
  }

  await db
    .update(schema.students)
    .set({
      fullName: parsed.data.fullName,
      rollNumber: parsed.data.rollNumber,
      classId: validBatch.classId,
      batchId: validBatch.id,
      monthlyFee: parsed.data.monthlyFee,
      schoolName: parsed.data.schoolName,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(schema.students.id, parsed.data.studentId),
        eq(schema.students.centerId, membership.centerId),
        isNull(schema.students.deletedAt),
      ),
    );

  revalidatePath("/admin");
  revalidatePath("/admin/students");
  revalidatePath("/admin/guardians");
  revalidatePath("/admin/fees");
  return { success: "শিক্ষার্থীর তথ্য আপডেট হয়েছে ✓" };
}

/* ============================================================================
 * 7. Admin 1-Click Password Reset for Teacher / Guardian
 * ========================================================================== */
function generateTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = randomBytes(8);
  let out = "";
  for (let i = 0; i < 8; i += 1) {
    out += chars[bytes[i]! % chars.length];
  }
  return out;
}

export async function resetMemberPasswordAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { membership } = await requireRole(["admin"]);
  const targetProfileId = String(formData.get("profileId") ?? "");
  const expectedRole =
    String(formData.get("role") ?? "") === "teacher" ? "teacher" : "guardian";

  if (!targetProfileId) {
    return { error: "সঠিক অ্যাকাউন্ট পাওয়া যায়নি।" };
  }

  const db = getDb();
  const [target] = await db
    .select({
      profileId: schema.profiles.id,
      fullName: schema.profiles.fullName,
      phone: schema.profiles.phone,
      email: schema.profiles.email,
    })
    .from(schema.centerMembers)
    .innerJoin(
      schema.profiles,
      eq(schema.centerMembers.profileId, schema.profiles.id),
    )
    .where(
      and(
        eq(schema.centerMembers.centerId, membership.centerId),
        eq(schema.centerMembers.profileId, targetProfileId),
        eq(schema.centerMembers.role, expectedRole),
      ),
    )
    .limit(1);

  if (!target || !target.phone) {
    return { error: "এই সেন্টারে অ্যাকাউন্টটি পাওয়া যায়নি।" };
  }

  const tempPassword = generateTempPassword();
  const newHash = await hashPassword(tempPassword);
  const now = new Date();

  await db.transaction(async (tx) => {
    await tx
      .update(schema.profiles)
      .set({
        passwordHash: newHash,
        mustChangePassword: expectedRole === "teacher",
        updatedAt: now,
      })
      .where(eq(schema.profiles.id, target.profileId));

    // Revoke all existing active sessions for security
    await tx
      .update(schema.sessions)
      .set({ revokedAt: now })
      .where(
        and(
          eq(schema.sessions.profileId, target.profileId),
          isNull(schema.sessions.revokedAt),
        ),
      );
  });

  return {
    success: "নতুন পাসওয়ার্ড তৈরি হয়েছে ✓",
    createdLogin: {
      centerName: membership.centerName,
      role: expectedRole,
      fullName: target.fullName,
      phone: target.phone,
      email: target.email,
      initialPassword: tempPassword,
      loginUrl: getLoginUrl(),
    },
  };
}
