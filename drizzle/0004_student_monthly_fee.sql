-- CoachingOS: Optional default monthly tuition fee per student
-- Allows each student to have their own recurring monthly fee (e.g. 1000, or 700 with discount)
-- which auto-populates on /admin/fees every month.

ALTER TABLE "students"
  ADD COLUMN IF NOT EXISTS "monthly_fee" integer;
--> statement-breakpoint

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'students_monthly_fee_non_negative'
  ) THEN
    ALTER TABLE "students"
      ADD CONSTRAINT "students_monthly_fee_non_negative"
      CHECK ("monthly_fee" IS NULL OR "monthly_fee" >= 0);
  END IF;
END $$;
