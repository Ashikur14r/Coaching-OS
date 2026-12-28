import { existsSync } from "node:fs";
import { inArray } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { getDb, schema } from "@/db";
import { hashPassword } from "@/lib/auth/password";
import {
  checkPersistentRateLimit,
  resetPersistentRateLimit,
} from "@/lib/auth/rate-limit";
import { listStudentsWithGuardians } from "@/services/admin";
import {
  getAccessibleBatchesForAttendance,
  verifyBatchAccess,
} from "@/services/attendance";
import { listAccessibleExaminations } from "@/services/exams";
import {
  getChildPublishedExams,
  getChildTeacherComments,
  listGuardianLinkedChildren,
  selectAuthorizedChild,
} from "@/services/guardian";

if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const runLive = process.env.RUN_LIVE_DB_TESTS === "1";

describe.runIf(runLive)("Live Neon PostgreSQL security & integrity verification", () => {
  it(
    "enforces multi-tenant isolation, teacher batch scoping, duplicate prevention, and guardian privacy",
    async () => {
      const db = getDb();
      const suffix = `e2e_${Date.now()}`;
      const createdProfileIds: string[] = [];
      const createdCenterIds: string[] = [];

      try {
        const pwHash = await hashPassword("TestPass@2026");

        const [ownerA, ownerB, teacherA, guardianA] = await db
          .insert(schema.profiles)
          .values([
            {
              fullName: "Owner A",
              phone: `+8801700${String(Date.now()).slice(-6)}`,
              passwordHash: pwHash,
              mustChangePassword: false,
            },
            {
              fullName: "Owner B",
              phone: `+8801800${String(Date.now()).slice(-6)}`,
              passwordHash: pwHash,
              mustChangePassword: false,
            },
            {
              fullName: "Teacher A",
              phone: `+8801900${String(Date.now()).slice(-6)}`,
              passwordHash: pwHash,
              mustChangePassword: false,
            },
            {
              fullName: "Guardian A",
              phone: `+8801600${String(Date.now()).slice(-6)}`,
              passwordHash: pwHash,
              mustChangePassword: false,
            },
          ])
          .returning({ id: schema.profiles.id });

        expect(ownerA && ownerB && teacherA && guardianA).toBeTruthy();
        createdProfileIds.push(
          ownerA!.id,
          ownerB!.id,
          teacherA!.id,
          guardianA!.id,
        );

        const [centerA, centerB] = await db
          .insert(schema.coachingCenters)
          .values([
            {
              name: "Test Center A",
              slug: `center-a-${suffix}`,
              ownerProfileId: ownerA!.id,
            },
            {
              name: "Test Center B",
              slug: `center-b-${suffix}`,
              ownerProfileId: ownerB!.id,
            },
          ])
          .returning({ id: schema.coachingCenters.id });

        expect(centerA && centerB).toBeTruthy();
        createdCenterIds.push(centerA!.id, centerB!.id);

        const [classA, classB] = await db
          .insert(schema.classes)
          .values([
            { centerId: centerA!.id, name: "নবম শ্রেণি" },
            { centerId: centerB!.id, name: "দশম শ্রেণি" },
          ])
          .returning({ id: schema.classes.id });

        const [batchA1, batchA2, batchB1] = await db
          .insert(schema.batches)
          .values([
            { centerId: centerA!.id, classId: classA!.id, name: "সকাল ব্যাচ" },
            { centerId: centerA!.id, classId: classA!.id, name: "বিকাল ব্যাচ" },
            {
              centerId: centerB!.id,
              classId: classB!.id,
              name: "বিজ্ঞান ব্যাচ",
            },
          ])
          .returning({ id: schema.batches.id });

        await db.insert(schema.teacherBatchAssignments).values({
          centerId: centerA!.id,
          teacherProfileId: teacherA!.id,
          batchId: batchA1!.id,
          assignedBy: ownerA!.id,
        });

        const [studentA1, studentA2, studentB1] = await db
          .insert(schema.students)
          .values([
            {
              centerId: centerA!.id,
              classId: classA!.id,
              batchId: batchA1!.id,
              fullName: "শিক্ষার্থী এ-১",
              rollNumber: "1",
              admissionDate: "2026-12-27",
              createdBy: ownerA!.id,
            },
            {
              centerId: centerA!.id,
              classId: classA!.id,
              batchId: batchA2!.id,
              fullName: "শিক্ষার্থী এ-২",
              rollNumber: "2",
              admissionDate: "2026-12-27",
              createdBy: ownerA!.id,
            },
            {
              centerId: centerB!.id,
              classId: classB!.id,
              batchId: batchB1!.id,
              fullName: "শিক্ষার্থী বি-১",
              rollNumber: "1",
              admissionDate: "2026-12-27",
              createdBy: ownerB!.id,
            },
          ])
          .returning({ id: schema.students.id });

        // 1. Multi-tenant isolation
        const centerAStudents = await listStudentsWithGuardians(centerA!.id);
        expect(centerAStudents).toHaveLength(2);
        expect(centerAStudents.every((s) => s.id !== studentB1!.id)).toBe(true);

        // 2. Teacher batch isolation
        const teacherBatches = await getAccessibleBatchesForAttendance(
          centerA!.id,
          teacherA!.id,
          "teacher",
        );
        expect(teacherBatches).toHaveLength(1);
        expect(teacherBatches[0]?.id).toBe(batchA1!.id);
        expect(
          await verifyBatchAccess(
            centerA!.id,
            teacherA!.id,
            "teacher",
            batchA2!.id,
          ),
        ).toBeNull();

        // 3. Attendance duplicate prevention at PostgreSQL constraint level
        const [attSession] = await db
          .insert(schema.attendanceSessions)
          .values({
            centerId: centerA!.id,
            batchId: batchA1!.id,
            sessionDate: "2026-12-27",
            sessionNumber: 1,
            editDeadlineAt: new Date(Date.now() + 3600_000),
            submittedBy: teacherA!.id,
            updatedBy: teacherA!.id,
          })
          .returning({ id: schema.attendanceSessions.id });

        await db.insert(schema.attendanceRecords).values({
          centerId: centerA!.id,
          sessionId: attSession!.id,
          studentId: studentA1!.id,
          status: "present",
          createdBy: teacherA!.id,
          updatedBy: teacherA!.id,
        });

        await expect(
          db.insert(schema.attendanceRecords).values({
            centerId: centerA!.id,
            sessionId: attSession!.id,
            studentId: studentA1!.id,
            status: "absent",
            createdBy: teacherA!.id,
            updatedBy: teacherA!.id,
          }),
        ).rejects.toThrow();

        // 4. Guardian family isolation & draft exam hiding
        const [guardianRec] = await db
          .insert(schema.guardians)
          .values({
            centerId: centerA!.id,
            profileId: guardianA!.id,
            fullName: "Guardian A",
          })
          .returning({ id: schema.guardians.id });

        await db.insert(schema.studentGuardians).values({
          centerId: centerA!.id,
          studentId: studentA1!.id,
          guardianId: guardianRec!.id,
          relationship: "পিতা",
        });

        const linked = await listGuardianLinkedChildren(
          centerA!.id,
          guardianA!.id,
        );
        expect(linked).toHaveLength(1);
        expect(selectAuthorizedChild(linked, studentA2!.id)?.studentId).toBe(
          studentA1!.id,
        );

        const [draftExam, publishedExam] = await db
          .insert(schema.examinations)
          .values([
            {
              centerId: centerA!.id,
              classId: classA!.id,
              batchId: batchA1!.id,
              title: "খসড়া পরীক্ষা",
              examDate: "2026-12-27",
              status: "draft",
              createdBy: teacherA!.id,
            },
            {
              centerId: centerA!.id,
              classId: classA!.id,
              batchId: batchA1!.id,
              title: "প্রকাশিত পরীক্ষা",
              examDate: "2026-12-27",
              status: "published",
              publishedAt: new Date(),
              publishedBy: teacherA!.id,
              createdBy: teacherA!.id,
            },
          ])
          .returning({ id: schema.examinations.id });

        const [mathSub] = await db
          .insert(schema.subjects)
          .values({ centerId: centerA!.id, name: "গণিত" })
          .returning({ id: schema.subjects.id });

        const [draftSub, pubSub] = await db
          .insert(schema.examSubjects)
          .values([
            {
              centerId: centerA!.id,
              examinationId: draftExam!.id,
              subjectId: mathSub!.id,
              maxMarks: 100,
            },
            {
              centerId: centerA!.id,
              examinationId: publishedExam!.id,
              subjectId: mathSub!.id,
              maxMarks: 100,
            },
          ])
          .returning({ id: schema.examSubjects.id });

        await db.insert(schema.examResults).values([
          {
            centerId: centerA!.id,
            examinationId: draftExam!.id,
            examSubjectId: draftSub!.id,
            studentId: studentA1!.id,
            obtainedMarks: "95.00",
            createdBy: teacherA!.id,
            updatedBy: teacherA!.id,
          },
          {
            centerId: centerA!.id,
            examinationId: publishedExam!.id,
            examSubjectId: pubSub!.id,
            studentId: studentA1!.id,
            obtainedMarks: "88.00",
            createdBy: teacherA!.id,
            updatedBy: teacherA!.id,
          },
        ]);

        const guardianExams = await getChildPublishedExams(
          centerA!.id,
          studentA1!.id,
        );
        expect(guardianExams).toHaveLength(1);
        expect(guardianExams[0]?.examinationId).toBe(publishedExam!.id);

        await db.insert(schema.teacherComments).values([
          {
            centerId: centerA!.id,
            studentId: studentA1!.id,
            teacherProfileId: teacherA!.id,
            comment: "অভ্যন্তরীণ নোট",
            isVisibleToGuardian: false,
          },
          {
            centerId: centerA!.id,
            studentId: studentA1!.id,
            teacherProfileId: teacherA!.id,
            comment: "অভিভাবকের জন্য মন্তব্য",
            isVisibleToGuardian: true,
          },
        ]);

        const guardianComments = await getChildTeacherComments(
          centerA!.id,
          studentA1!.id,
        );
        expect(guardianComments).toHaveLength(1);
        expect(guardianComments[0]?.comment).toBe("অভিভাবকের জন্য মন্তব্য");

        const centerBExams = await listAccessibleExaminations(
          centerB!.id,
          ownerB!.id,
          "admin",
        );
        expect(centerBExams).toHaveLength(0);

        // 5. Persistent Postgres-backed rate limiting
        const rlKey = `live-test-rl:${suffix}`;
        try {
          expect((await checkPersistentRateLimit(rlKey, 2, 60_000)).allowed).toBe(
            true,
          );
          expect((await checkPersistentRateLimit(rlKey, 2, 60_000)).allowed).toBe(
            true,
          );
          expect((await checkPersistentRateLimit(rlKey, 2, 60_000)).allowed).toBe(
            false,
          );
          await resetPersistentRateLimit(rlKey);
          expect((await checkPersistentRateLimit(rlKey, 2, 60_000)).allowed).toBe(
            true,
          );
        } finally {
          await resetPersistentRateLimit(rlKey);
        }
      } finally {
        if (createdCenterIds.length > 0) {
          await db
            .delete(schema.coachingCenters)
            .where(inArray(schema.coachingCenters.id, createdCenterIds));
        }
        if (createdProfileIds.length > 0) {
          await db
            .delete(schema.profiles)
            .where(inArray(schema.profiles.id, createdProfileIds));
        }
      }
    },
    30_000,
  );
});
