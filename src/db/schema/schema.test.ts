import { describe, expect, it } from "vitest";
import { getTableName } from "drizzle-orm";
import * as schema from "@/db/schema";

describe("CoachingOS PostgreSQL schema foundation", () => {
  it("defines all 18 core multi-tenant tables", () => {
    const tables = [
      schema.profiles,
      schema.sessions,
      schema.coachingCenters,
      schema.centerMembers,
      schema.classes,
      schema.batches,
      schema.teacherBatchAssignments,
      schema.students,
      schema.guardians,
      schema.studentGuardians,
      schema.attendanceSessions,
      schema.attendanceRecords,
      schema.attendanceHistory,
      schema.examinations,
      schema.subjects,
      schema.examSubjects,
      schema.examResults,
      schema.teacherComments,
      schema.studentFees,
    ];

    const names = tables.map((t) => getTableName(t));
    expect(names).toEqual([
      "profiles",
      "sessions",
      "coaching_centers",
      "center_members",
      "classes",
      "batches",
      "teacher_batch_assignments",
      "students",
      "guardians",
      "student_guardians",
      "attendance_sessions",
      "attendance_records",
      "attendance_history",
      "examinations",
      "subjects",
      "exam_subjects",
      "exam_results",
      "teacher_comments",
      "student_fees",
    ]);
  });

  it("includes center_id on every center-owned multi-tenant table", () => {
    const tenantTables = [
      schema.centerMembers,
      schema.classes,
      schema.batches,
      schema.teacherBatchAssignments,
      schema.students,
      schema.guardians,
      schema.studentGuardians,
      schema.attendanceSessions,
      schema.attendanceRecords,
      schema.attendanceHistory,
      schema.examinations,
      schema.subjects,
      schema.examSubjects,
      schema.examResults,
      schema.teacherComments,
      schema.studentFees,
    ];

    for (const table of tenantTables) {
      expect("centerId" in table).toBe(true);
    }
  });

  it("enforces soft delete (deletedAt) on critical student, attendance, and exam tables", () => {
    const softDeletableTables = [
      schema.coachingCenters,
      schema.classes,
      schema.batches,
      schema.students,
      schema.guardians,
      schema.attendanceSessions,
      schema.attendanceRecords,
      schema.examinations,
      schema.subjects,
      schema.examResults,
      schema.teacherComments,
      schema.studentFees,
    ];

    for (const table of softDeletableTables) {
      expect("deletedAt" in table).toBe(true);
    }
  });
});
