import { and, asc, count, desc, eq, isNull } from "drizzle-orm";
import { getDb, schema } from "@/db";

export async function getAdminDashboardStats(centerId: string) {
  const db = getDb();

  const [
    [studentCount],
    [teacherCount],
    [batchCount],
    [classCount],
    [guardianCount],
  ] = await Promise.all([
    db
      .select({ value: count() })
      .from(schema.students)
      .where(
        and(
          eq(schema.students.centerId, centerId),
          eq(schema.students.status, "active"),
          isNull(schema.students.deletedAt),
        ),
      ),
    db
      .select({ value: count() })
      .from(schema.centerMembers)
      .where(
        and(
          eq(schema.centerMembers.centerId, centerId),
          eq(schema.centerMembers.role, "teacher"),
          eq(schema.centerMembers.isActive, true),
        ),
      ),
    db
      .select({ value: count() })
      .from(schema.batches)
      .where(
        and(
          eq(schema.batches.centerId, centerId),
          eq(schema.batches.isActive, true),
          isNull(schema.batches.deletedAt),
        ),
      ),
    db
      .select({ value: count() })
      .from(schema.classes)
      .where(
        and(
          eq(schema.classes.centerId, centerId),
          eq(schema.classes.isActive, true),
          isNull(schema.classes.deletedAt),
        ),
      ),
    db
      .select({ value: count() })
      .from(schema.guardians)
      .where(
        and(
          eq(schema.guardians.centerId, centerId),
          isNull(schema.guardians.deletedAt),
        ),
      ),
  ]);

  return {
    activeStudents: studentCount?.value ?? 0,
    activeTeachers: teacherCount?.value ?? 0,
    activeBatches: batchCount?.value ?? 0,
    activeClasses: classCount?.value ?? 0,
    totalGuardians: guardianCount?.value ?? 0,
  };
}

export async function getCenterProfile(centerId: string) {
  const db = getDb();
  const [center] = await db
    .select({
      id: schema.coachingCenters.id,
      name: schema.coachingCenters.name,
      slug: schema.coachingCenters.slug,
      address: schema.coachingCenters.address,
      phone: schema.coachingCenters.phone,
    })
    .from(schema.coachingCenters)
    .where(
      and(
        eq(schema.coachingCenters.id, centerId),
        isNull(schema.coachingCenters.deletedAt),
      ),
    )
    .limit(1);

  return center ?? null;
}

export async function listClassesAndBatches(centerId: string) {
  const db = getDb();

  const [classList, batchList] = await Promise.all([
    db
      .select({
        id: schema.classes.id,
        name: schema.classes.name,
        displayOrder: schema.classes.displayOrder,
      })
      .from(schema.classes)
      .where(
        and(
          eq(schema.classes.centerId, centerId),
          isNull(schema.classes.deletedAt),
        ),
      )
      .orderBy(asc(schema.classes.displayOrder), asc(schema.classes.name)),

    db
      .select({
        id: schema.batches.id,
        classId: schema.batches.classId,
        className: schema.classes.name,
        name: schema.batches.name,
        defaultStartTime: schema.batches.defaultStartTime,
        defaultEndTime: schema.batches.defaultEndTime,
        scheduleNote: schema.batches.scheduleNote,
      })
      .from(schema.batches)
      .innerJoin(schema.classes, eq(schema.batches.classId, schema.classes.id))
      .where(
        and(
          eq(schema.batches.centerId, centerId),
          isNull(schema.batches.deletedAt),
          isNull(schema.classes.deletedAt),
        ),
      )
      .orderBy(asc(schema.classes.displayOrder), asc(schema.batches.name)),
  ]);

  return { classes: classList, batches: batchList };
}

export async function listTeachersWithBatches(centerId: string) {
  const db = getDb();

  const [teacherRows, assignmentRows] = await Promise.all([
    db
      .select({
        memberId: schema.centerMembers.id,
        profileId: schema.profiles.id,
        fullName: schema.profiles.fullName,
        phone: schema.profiles.phone,
        email: schema.profiles.email,
        isActive: schema.centerMembers.isActive,
        createdAt: schema.centerMembers.createdAt,
      })
      .from(schema.centerMembers)
      .innerJoin(
        schema.profiles,
        eq(schema.centerMembers.profileId, schema.profiles.id),
      )
      .where(
        and(
          eq(schema.centerMembers.centerId, centerId),
          eq(schema.centerMembers.role, "teacher"),
        ),
      )
      .orderBy(desc(schema.centerMembers.createdAt)),

    db
      .select({
        assignmentId: schema.teacherBatchAssignments.id,
        teacherProfileId: schema.teacherBatchAssignments.teacherProfileId,
        batchId: schema.batches.id,
        batchName: schema.batches.name,
        className: schema.classes.name,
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
          isNull(schema.batches.deletedAt),
        ),
      ),
  ]);

  const assignmentMap = new Map<
    string,
    Array<{
      assignmentId: string;
      batchId: string;
      batchName: string;
      className: string;
    }>
  >();

  for (const row of assignmentRows) {
    const existing = assignmentMap.get(row.teacherProfileId) ?? [];
    existing.push({
      assignmentId: row.assignmentId,
      batchId: row.batchId,
      batchName: row.batchName,
      className: row.className,
    });
    assignmentMap.set(row.teacherProfileId, existing);
  }

  return teacherRows.map((teacher) => ({
    ...teacher,
    assignedBatches: assignmentMap.get(teacher.profileId) ?? [],
  }));
}

export async function listStudentsWithGuardians(
  centerId: string,
  filterBatchId?: string,
) {
  const db = getDb();

  const whereConditions = [
    eq(schema.students.centerId, centerId),
    isNull(schema.students.deletedAt),
  ];

  if (filterBatchId) {
    whereConditions.push(eq(schema.students.batchId, filterBatchId));
  }

  const [studentRows, linkRows] = await Promise.all([
    db
      .select({
        id: schema.students.id,
        fullName: schema.students.fullName,
        rollNumber: schema.students.rollNumber,
        classId: schema.students.classId,
        className: schema.classes.name,
        batchId: schema.students.batchId,
        batchName: schema.batches.name,
        admissionDate: schema.students.admissionDate,
        monthlyFee: schema.students.monthlyFee,
        status: schema.students.status,
        schoolName: schema.students.schoolName,
        studentPhone: schema.students.studentPhone,
      })
      .from(schema.students)
      .innerJoin(schema.classes, eq(schema.students.classId, schema.classes.id))
      .innerJoin(schema.batches, eq(schema.students.batchId, schema.batches.id))
      .where(and(...whereConditions))
      .orderBy(asc(schema.students.rollNumber), asc(schema.students.fullName)),

    db
      .select({
        linkId: schema.studentGuardians.id,
        studentId: schema.studentGuardians.studentId,
        guardianId: schema.guardians.id,
        guardianName: schema.guardians.fullName,
        guardianPhone: schema.guardians.phone,
        relationship: schema.studentGuardians.relationship,
      })
      .from(schema.studentGuardians)
      .innerJoin(
        schema.guardians,
        eq(schema.studentGuardians.guardianId, schema.guardians.id),
      )
      .where(
        and(
          eq(schema.studentGuardians.centerId, centerId),
          isNull(schema.guardians.deletedAt),
        ),
      ),
  ]);

  const guardianMap = new Map<
    string,
    Array<{
      linkId: string;
      guardianId: string;
      guardianName: string;
      guardianPhone: string | null;
      relationship: string;
    }>
  >();

  for (const link of linkRows) {
    const existing = guardianMap.get(link.studentId) ?? [];
    existing.push({
      linkId: link.linkId,
      guardianId: link.guardianId,
      guardianName: link.guardianName,
      guardianPhone: link.guardianPhone,
      relationship: link.relationship,
    });
    guardianMap.set(link.studentId, existing);
  }

  return studentRows.map((student) => ({
    ...student,
    guardians: guardianMap.get(student.id) ?? [],
  }));
}

export async function listGuardiansWithChildren(centerId: string) {
  const db = getDb();

  const [guardianRows, linkRows] = await Promise.all([
    db
      .select({
        id: schema.guardians.id,
        profileId: schema.guardians.profileId,
        fullName: schema.guardians.fullName,
        phone: schema.guardians.phone,
        email: schema.guardians.email,
        createdAt: schema.guardians.createdAt,
      })
      .from(schema.guardians)
      .where(
        and(
          eq(schema.guardians.centerId, centerId),
          isNull(schema.guardians.deletedAt),
        ),
      )
      .orderBy(desc(schema.guardians.createdAt)),

    db
      .select({
        linkId: schema.studentGuardians.id,
        guardianId: schema.studentGuardians.guardianId,
        studentId: schema.students.id,
        studentName: schema.students.fullName,
        rollNumber: schema.students.rollNumber,
        batchName: schema.batches.name,
        relationship: schema.studentGuardians.relationship,
      })
      .from(schema.studentGuardians)
      .innerJoin(
        schema.students,
        eq(schema.studentGuardians.studentId, schema.students.id),
      )
      .innerJoin(schema.batches, eq(schema.students.batchId, schema.batches.id))
      .where(
        and(
          eq(schema.studentGuardians.centerId, centerId),
          isNull(schema.students.deletedAt),
        ),
      ),
  ]);

  const childrenMap = new Map<
    string,
    Array<{
      linkId: string;
      studentId: string;
      studentName: string;
      rollNumber: string;
      batchName: string;
      relationship: string;
    }>
  >();

  for (const row of linkRows) {
    const existing = childrenMap.get(row.guardianId) ?? [];
    existing.push({
      linkId: row.linkId,
      studentId: row.studentId,
      studentName: row.studentName,
      rollNumber: row.rollNumber,
      batchName: row.batchName,
      relationship: row.relationship,
    });
    childrenMap.set(row.guardianId, existing);
  }

  return guardianRows.map((guardian) => ({
    ...guardian,
    children: childrenMap.get(guardian.id) ?? [],
  }));
}
