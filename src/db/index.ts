import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
  coachingOsSql?: postgres.Sql;
  coachingOsDb?: Database;
};

/**
 * Provider-agnostic PostgreSQL client (works identically on Neon, Supabase, or local Postgres).
 * Uses `prepare: false` for compatibility with transaction poolers (Neon pooler / Supabase Supavisor).
 */
export function getDb(): Database {
  if (globalForDb.coachingOsDb) {
    return globalForDb.coachingOsDb;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not configured. Set it in .env.local before querying the database.",
    );
  }

  const sqlClient = postgres(connectionString, {
    prepare: false,
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  });

  const db = drizzle(sqlClient, { schema });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.coachingOsSql = sqlClient;
    globalForDb.coachingOsDb = db;
  }

  return db;
}

export * as schema from "./schema";
