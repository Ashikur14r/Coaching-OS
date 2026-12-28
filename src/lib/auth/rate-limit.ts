import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { logWarn } from "@/lib/logger";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Pure in-memory fixed-window rate limiter (used for unit tests and local fallback
 * when DATABASE_URL is not configured).
 */
export function checkRateLimit(
  key: string,
  maxAttempts = 10,
  windowMs = 15 * 60 * 1000,
  now = Date.now(),
): RateLimitResult {
  const existing = store.get(key);

  if (!existing || now >= existing.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, maxAttempts - 1),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= maxAttempts) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxAttempts - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function resetRateLimit(key: string): void {
  store.delete(key);
}

/**
 * Serverless-safe persistent rate limiter backed by PostgreSQL (`rate_limits`).
 * Uses a single atomic INSERT ... ON CONFLICT DO UPDATE statement so concurrent
 * Vercel serverless instances cannot race or bypass brute-force limits.
 */
export async function checkPersistentRateLimit(
  key: string,
  maxAttempts = 10,
  windowMs = 15 * 60 * 1000,
): Promise<RateLimitResult> {
  if (!process.env.DATABASE_URL) {
    return checkRateLimit(key, maxAttempts, windowMs);
  }

  const now = new Date();
  const nextResetAt = new Date(now.getTime() + windowMs);

  try {
    const db = getDb();
    const [row] = await db
      .insert(schema.rateLimits)
      .values({
        key,
        count: 1,
        resetAt: nextResetAt,
      })
      .onConflictDoUpdate({
        target: schema.rateLimits.key,
        set: {
          count: sql`CASE WHEN ${schema.rateLimits.resetAt} <= ${now} THEN 1 ELSE ${schema.rateLimits.count} + 1 END`,
          resetAt: sql`CASE WHEN ${schema.rateLimits.resetAt} <= ${now} THEN ${nextResetAt} ELSE ${schema.rateLimits.resetAt} END`,
        },
      })
      .returning({
        count: schema.rateLimits.count,
        resetAt: schema.rateLimits.resetAt,
      });

    if (!row) {
      return checkRateLimit(key, maxAttempts, windowMs);
    }

    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((row.resetAt.getTime() - now.getTime()) / 1000),
    );

    if (row.count > maxAttempts) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, maxAttempts - row.count),
      retryAfterSeconds,
    };
  } catch (error) {
    // Graceful fallback if migration 0005 has not been applied yet on a fresh DB
    logWarn("rate_limit.db_fallback", {
      reason: error instanceof Error ? error.message : String(error),
    });
    return checkRateLimit(key, maxAttempts, windowMs);
  }
}

export async function resetPersistentRateLimit(key: string): Promise<void> {
  resetRateLimit(key);
  if (!process.env.DATABASE_URL) return;

  try {
    const db = getDb();
    await db.delete(schema.rateLimits).where(eq(schema.rateLimits.key, key));
  } catch (error) {
    logWarn("rate_limit.reset_failed", {
      reason: error instanceof Error ? error.message : String(error),
    });
  }
}
