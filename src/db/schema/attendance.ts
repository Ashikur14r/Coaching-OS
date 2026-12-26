import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  integer,
  date,
  time,
  timestamp,
  uniqueIndex,
  index,
  check,
} from "drizzle-orm/pg-core";
import { coachingCenters, profiles } from "./auth";
import { batches, students } from "./academics";
import { attendanceStatusEnum } from "./enums";

/**
 * 11. attendance_sessions — Per-class-session attendance header.
 * Enforces teacher edit lock via server-controlled `edit_deadline_at`.
 */
export const attendanceSessions = pgTable(
  "attendance_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    batchId: uuid("batch_id")
      .notNull()
      .references(() => batches.id, { onDelete: "restrict" }),
    sessionDate: date("session_date").notNull(),
    /** Supports multiple class sessions for the same batch on the same day */
    sessionNumber: integer("session_number").notNull().default(1),
    classStartTime: time("class_start_time"),
    classEndTime: time("class_end_time"),
    /** Server-enforced deadline: teachers can edit only while NOW() <= edit_deadline_at */
    editDeadlineAt: timestamp("edit_deadline_at", {
      withTimezone: true,
    }).notNull(),
    submittedBy: uuid("submitted_by")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    submittedAt: timestamp("submitted_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedBy: uuid("updated_by")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("attendance_sessions_batch_date_num_active_unique_idx")
      .on(table.centerId, table.batchId, table.sessionDate, table.sessionNumber)
      .where(sql`${table.deletedAt} IS NULL`),
    index("attendance_sessions_center_date_idx").on(
      table.centerId,
      table.sessionDate,
    ),
    check("attendance_sessions_number_positive", sql`${table.sessionNumber} >= 1`),
  ],
);

/**
 * 12. attendance_records — Individual student attendance per session.
 * Unique constraint on (session_id, student_id) strictly prevents duplicates.
 */
export const attendanceRecords = pgTable(
  "attendance_records",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => attendanceSessions.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "restrict" }),
    status: attendanceStatusEnum("status").notNull().default("present"),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedBy: uuid("updated_by")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("attendance_records_session_student_unique_idx").on(
      table.sessionId,
      table.studentId,
    ),
    index("attendance_records_center_student_idx").on(
      table.centerId,
      table.studentId,
    ),
  ],
);

/**
 * 13. attendance_history — Append-only audit trail for every submission and correction.
 * Always uses server-generated `changed_at` timestamps.
 */
export const attendanceHistory = pgTable(
  "attendance_history",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    attendanceRecordId: uuid("attendance_record_id")
      .notNull()
      .references(() => attendanceRecords.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => attendanceSessions.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "restrict" }),
    previousStatus: attendanceStatusEnum("previous_status"),
    newStatus: attendanceStatusEnum("new_status").notNull(),
    changedBy: uuid("changed_by")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    changedAt: timestamp("changed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    reason: text("reason"),
  },
  (table) => [
    index("attendance_history_record_idx").on(table.attendanceRecordId),
    index("attendance_history_center_changed_at_idx").on(
      table.centerId,
      table.changedAt,
    ),
  ],
);
