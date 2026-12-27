import { pgEnum } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", [
  "admin",
  "teacher",
  "guardian",
]);

export const studentStatusEnum = pgEnum("student_status", [
  "active",
  "inactive",
]);

export const attendanceStatusEnum = pgEnum("attendance_status", [
  "present",
  "absent",
]);

export const examStatusEnum = pgEnum("exam_status", ["draft", "published"]);

export const feeStatusEnum = pgEnum("fee_status", ["paid", "due"]);
