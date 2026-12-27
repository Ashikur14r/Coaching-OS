-- Monthly Student Tuition Fee Tracking (Admin write, Guardian read for linked children)
DO $$ BEGIN
  CREATE TYPE "public"."fee_status" AS ENUM('paid', 'due');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "student_fees" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "center_id" uuid NOT NULL REFERENCES "coaching_centers"("id") ON DELETE CASCADE,
  "student_id" uuid NOT NULL REFERENCES "students"("id") ON DELETE RESTRICT,
  "fee_month" text NOT NULL,
  "amount" integer DEFAULT 0 NOT NULL,
  "status" "fee_status" DEFAULT 'paid' NOT NULL,
  "paid_at" timestamp with time zone,
  "note" text,
  "recorded_by" uuid NOT NULL REFERENCES "profiles"("id") ON DELETE RESTRICT,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "deleted_at" timestamp with time zone,
  CONSTRAINT "student_fees_amount_non_negative" CHECK ("amount" >= 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS "student_fees_center_student_month_active_unique_idx"
  ON "student_fees" USING btree ("center_id", "student_id", "fee_month")
  WHERE "deleted_at" IS NULL;

CREATE INDEX IF NOT EXISTS "student_fees_center_month_idx"
  ON "student_fees" USING btree ("center_id", "fee_month");

ALTER TABLE student_fees ENABLE ROW LEVEL SECURITY;

CREATE POLICY student_fees_role_isolation ON student_fees
  USING (
    center_id = app_current_center_id()
    AND (
      app_current_role() = 'admin'
      OR (
        app_current_role() = 'guardian'
        AND EXISTS (
          SELECT 1
          FROM student_guardians sg
          JOIN guardians g ON g.id = sg.guardian_id
          WHERE sg.student_id = student_fees.student_id
            AND g.profile_id = app_current_profile_id()
        )
      )
    )
  )
  WITH CHECK (
    center_id = app_current_center_id()
    AND app_current_role() = 'admin'
  );
