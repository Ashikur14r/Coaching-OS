import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  integer,
  numeric,
  boolean,
  date,
  timestamp,
  uniqueIndex,
  index,
  check,
} from "drizzle-orm/pg-core";
import { coachingCenters, profiles } from "./auth";
import { batches, classes, students } from "./academics";
import { examStatusEnum } from "./enums";

/**
 * 14. examinations — Examinations assigned to a class (and optionally a specific batch).
 * Hidden from guardians until `status = 'published'`.
 */
export const examinations = pgTable(
  "examinations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "restrict" }),
    batchId: uuid("batch_id").references(() => batches.id, {
      onDelete: "restrict",
    }),
    title: text("title").notNull(),
    examDate: date("exam_date").notNull(),
    status: examStatusEnum("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    publishedBy: uuid("published_by").references(() => profiles.id, {
      onDelete: "restrict",
    }),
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
    index("examinations_center_class_idx").on(table.centerId, table.classId),
    index("examinations_center_status_idx").on(table.centerId, table.status),
  ],
);

/**
 * 15. subjects — Reusable subject list per coaching center (e.g., গণিত, ইংরেজি, পদার্থবিজ্ঞান).
 */
export const subjects = pgTable(
  "subjects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("subjects_center_name_active_unique_idx")
      .on(table.centerId, table.name)
      .where(sql`${table.deletedAt} IS NULL`),
  ],
);

/**
 * 16. exam_subjects — Links subjects to an examination with maximum/pass marks.
 */
export const examSubjects = pgTable(
  "exam_subjects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    examinationId: uuid("examination_id")
      .notNull()
      .references(() => examinations.id, { onDelete: "cascade" }),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "restrict" }),
    maxMarks: integer("max_marks").notNull(),
    passMarks: integer("pass_marks"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("exam_subjects_exam_subject_unique_idx").on(
      table.examinationId,
      table.subjectId,
    ),
    index("exam_subjects_center_exam_idx").on(
      table.centerId,
      table.examinationId,
    ),
    check("exam_subjects_max_marks_positive", sql`${table.maxMarks} > 0`),
    check(
      "exam_subjects_pass_marks_valid",
      sql`${table.passMarks} IS NULL OR (${table.passMarks} >= 0 AND ${table.passMarks} <= ${table.maxMarks})`,
    ),
  ],
);

/**
 * 17. exam_results — Subject-wise marks for each student (soft-deletable).
 */
export const examResults = pgTable(
  "exam_results",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    examinationId: uuid("examination_id")
      .notNull()
      .references(() => examinations.id, { onDelete: "cascade" }),
    examSubjectId: uuid("exam_subject_id")
      .notNull()
      .references(() => examSubjects.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "restrict" }),
    obtainedMarks: numeric("obtained_marks", { precision: 6, scale: 2 }),
    isAbsent: boolean("is_absent").notNull().default(false),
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
    uniqueIndex("exam_results_exam_subject_student_unique_idx").on(
      table.examSubjectId,
      table.studentId,
    ),
    index("exam_results_center_student_idx").on(
      table.centerId,
      table.studentId,
    ),
    index("exam_results_center_exam_idx").on(
      table.centerId,
      table.examinationId,
    ),
    check(
      "exam_results_marks_non_negative",
      sql`${table.obtainedMarks} IS NULL OR ${table.obtainedMarks} >= 0`,
    ),
  ],
);

/**
 * 18. teacher_comments — Individual student feedback by teachers (general or exam-specific).
 */
export const teacherComments = pgTable(
  "teacher_comments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    examinationId: uuid("examination_id").references(() => examinations.id, {
      onDelete: "set null",
    }),
    teacherProfileId: uuid("teacher_profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    comment: text("comment").notNull(),
    isVisibleToGuardian: boolean("is_visible_to_guardian")
      .notNull()
      .default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("teacher_comments_center_student_idx").on(
      table.centerId,
      table.studentId,
    ),
    index("teacher_comments_teacher_idx").on(table.teacherProfileId),
  ],
);
