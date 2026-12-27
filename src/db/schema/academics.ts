import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  date,
  time,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { coachingCenters, profiles } from "./auth";
import { studentStatusEnum } from "./enums";

/**
 * 5. classes — Academic classes within a coaching center (e.g., নবম শ্রেণি, দশম শ্রেণি).
 */
export const classes = pgTable(
  "classes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    displayOrder: integer("display_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("classes_center_idx").on(table.centerId),
    uniqueIndex("classes_center_name_active_unique_idx")
      .on(table.centerId, table.name)
      .where(sql`${table.deletedAt} IS NULL`),
  ],
);

/**
 * 6. batches — Batches under a class, with optional default class start/end times
 * used to calculate `edit_deadline_at` for teacher attendance editing.
 */
export const batches = pgTable(
  "batches",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    defaultStartTime: time("default_start_time"),
    defaultEndTime: time("default_end_time"),
    scheduleNote: text("schedule_note"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("batches_center_class_idx").on(table.centerId, table.classId),
    uniqueIndex("batches_center_class_name_active_unique_idx")
      .on(table.centerId, table.classId, table.name)
      .where(sql`${table.deletedAt} IS NULL`),
  ],
);

/**
 * 7. teacher_batch_assignments — Controls which batches a teacher can access.
 */
export const teacherBatchAssignments = pgTable(
  "teacher_batch_assignments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    teacherProfileId: uuid("teacher_profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    batchId: uuid("batch_id")
      .notNull()
      .references(() => batches.id, { onDelete: "cascade" }),
    assignedBy: uuid("assigned_by")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("teacher_batch_unique_idx").on(
      table.batchId,
      table.teacherProfileId,
    ),
    index("teacher_batch_center_teacher_idx").on(
      table.centerId,
      table.teacherProfileId,
    ),
  ],
);

/**
 * 8. students — Registered students (soft-deletable for data safety).
 */
export const students = pgTable(
  "students",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "restrict" }),
    batchId: uuid("batch_id")
      .notNull()
      .references(() => batches.id, { onDelete: "restrict" }),
    fullName: text("full_name").notNull(),
    rollNumber: text("roll_number").notNull(),
    admissionDate: date("admission_date").notNull().defaultNow(),
    monthlyFee: integer("monthly_fee"),
    status: studentStatusEnum("status").notNull().default("active"),
    gender: text("gender"),
    schoolName: text("school_name"),
    studentPhone: text("student_phone"),
    address: text("address"),
    notes: text("notes"),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("students_center_batch_idx").on(table.centerId, table.batchId),
    index("students_center_status_idx").on(table.centerId, table.status),
    uniqueIndex("students_center_batch_roll_active_unique_idx")
      .on(table.centerId, table.batchId, table.rollNumber)
      .where(sql`${table.deletedAt} IS NULL`),
  ],
);

/**
 * 9. guardians — Guardian profiles scoped to a coaching center.
 */
export const guardians = pgTable(
  "guardians",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    fullName: text("full_name").notNull(),
    phone: text("phone"),
    email: text("email"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("guardians_center_profile_unique_idx").on(
      table.centerId,
      table.profileId,
    ),
    index("guardians_center_idx").on(table.centerId),
  ],
);

/**
 * 10. student_guardians — Many-to-many link supporting multiple children per guardian
 * and multiple guardians per student.
 */
export const studentGuardians = pgTable(
  "student_guardians",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    guardianId: uuid("guardian_id")
      .notNull()
      .references(() => guardians.id, { onDelete: "cascade" }),
    relationship: text("relationship").notNull().default("অভিভাবক"),
    isPrimary: boolean("is_primary").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("student_guardians_unique_idx").on(
      table.studentId,
      table.guardianId,
    ),
    index("student_guardians_center_guardian_idx").on(
      table.centerId,
      table.guardianId,
    ),
  ],
);
