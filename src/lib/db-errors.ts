/**
 * Checks whether an unknown error thrown by `postgres` / Drizzle is a
 * PostgreSQL unique-constraint violation (SQLSTATE `23505`), including
 * wrapped `cause` chains.
 */
export function isPgUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current; depth += 1) {
    if (typeof current === "object") {
      const code = (current as Record<string, unknown>).code;
      if (code === "23505") return true;
      current = (current as Record<string, unknown>).cause;
    } else {
      break;
    }
  }
  return false;
}
