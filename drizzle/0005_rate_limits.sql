-- ==============================================================================
-- Migration 0005: Serverless-safe persistent rate limiting table
-- Shared across all Vercel serverless instances so brute-force limits cannot
-- be bypassed via cold starts or parallel lambda instances.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS "rate_limits" (
  "key" text PRIMARY KEY NOT NULL,
  "count" integer NOT NULL,
  "reset_at" timestamp with time zone NOT NULL
);

CREATE INDEX IF NOT EXISTS "rate_limits_reset_at_idx" ON "rate_limits" USING btree ("reset_at");
