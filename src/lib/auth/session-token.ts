import { createHash, randomBytes } from "crypto";

export const SESSION_COOKIE_NAME = "coachingos_session";
export const SESSION_DURATION_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

/**
 * Generates a cryptographically strong 32-byte URL-safe session token.
 * Store ONLY its SHA-256 hash in the database; send the raw token in an HttpOnly cookie.
 */
export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Computes a deterministic SHA-256 hex digest of a raw session token for DB lookup.
 */
export function hashSessionToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}
