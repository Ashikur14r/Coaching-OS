-- ==============================================================================
-- Migration 0006: Immutable audit history for student monthly tuition fees
-- Preserves every paid/due transition and amount edit with server timestamps.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS "student_fee_history" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "center_id" uuid NOT NULL REFERENCES "coaching_centers"("id") ON DELETE cascade,
  "student_fee_id" uuid NOT NULL REFERENCES "student_fees"("id") ON DELETE cascade,
  "student_id" uuid NOT NULL REFERENCES "students"("id") ON DELETE restrict,
  "fee_month" text NOT NULL,
  "previous_status" "fee_status",
  "new_status" "fee_status" NOT NULL,
  "previous_amount" integer,
  "new_amount" integer NOT NULL,
  "note" text,
  "changed_by" uuid NOT NULL REFERENCES "profiles"("id") ON DELETE restrict,
  "changed_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "student_fee_history_fee_idx" ON "student_fee_history" USING btree ("student_fee_id");
CREATE INDEX IF NOT EXISTS "student_fee_history_center_month_idx" ON "student_fee_history" USING btree ("center_id", "fee_month");
