-- Single-use invite codes for B2B coaching center onboarding
CREATE TABLE IF NOT EXISTS "center_invites" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "code" text NOT NULL,
  "note" text,
  "expires_at" timestamp with time zone,
  "used_at" timestamp with time zone,
  "used_by_center_id" uuid REFERENCES "coaching_centers"("id") ON DELETE SET NULL,
  "revoked_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "center_invites_code_unique_idx" ON "center_invites" USING btree ("code");
CREATE INDEX IF NOT EXISTS "center_invites_used_at_idx" ON "center_invites" USING btree ("used_at");
