import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  uniqueIndex,
  index,
  check,
} from "drizzle-orm/pg-core";
import { coachingCenters, profiles } from "./auth";
import { students } from "./academics";
import { feeStatusEnum } from "./enums";

/**
 * 19. student_fees — Simple monthly tuition fee tracking per student & month (`YYYY-MM`).
 * Admin-only write access; Guardians can view only their linked children's fee status.
 */
export const studentFees = pgTable(
  "student_fees",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "restrict" }),
    /** Month key in `YYYY-MM` format (e.g., `2026-12`) */
    feeMonth: text("fee_month").notNull(),
    /** Amount in BDT (Taka) */
    amount: integer("amount").notNull().default(0),
    status: feeStatusEnum("status").notNull().default("paid"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    note: text("note"),
    recordedBy: uuid("recorded_by")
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
    uniqueIndex("student_fees_center_student_month_active_unique_idx")
      .on(table.centerId, table.studentId, table.feeMonth)
      .where(sql`${table.deletedAt} IS NULL`),
    index("student_fees_center_month_idx").on(table.centerId, table.feeMonth),
    check("student_fees_amount_non_negative", sql`${table.amount} >= 0`),
  ],
);
