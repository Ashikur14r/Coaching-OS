import { sql } from "drizzle-orm";
import type { Database } from "@/db";
import type { UserRole } from "@/types/roles";

export interface TenantRlsContext {
  centerId: string;
  profileId: string;
  role: UserRole;
}

type TransactionCallback<T> = Parameters<Database["transaction"]>[0] extends (
  tx: infer Tx,
) => Promise<unknown>
  ? (tx: Tx) => Promise<T>
  : never;

/**
 * Executes a database transaction with PostgreSQL session-local RLS variables set.
 * Works identically across Neon, Supabase, and self-hosted PostgreSQL.
 */
export async function withTenantContext<T>(
  db: Database,
  ctx: TenantRlsContext,
  callback: TransactionCallback<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT set_config('app.current_center_id', ${ctx.centerId}, true)`,
    );
    await tx.execute(
      sql`SELECT set_config('app.current_profile_id', ${ctx.profileId}, true)`,
    );
    await tx.execute(
      sql`SELECT set_config('app.current_role', ${ctx.role}, true)`,
    );

    return callback(tx);
  });
}
