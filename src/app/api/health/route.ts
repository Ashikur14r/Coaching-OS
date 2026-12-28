import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { logError, logWarn } from "@/lib/logger";

/**
 * Lightweight production health endpoint for uptime monitors (Better Stack / UptimeRobot).
 * Never exposes database credentials, connection strings, or stack traces.
 */
export async function GET() {
  if (!process.env.DATABASE_URL) {
    logWarn("health.database_unconfigured");
    return NextResponse.json(
      { status: "degraded", database: "unconfigured" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const db = getDb();
    await db.execute(sql`SELECT 1`);
    return NextResponse.json(
      { status: "ok", database: "connected" },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    logError("health.database_unreachable", error);
    return NextResponse.json(
      { status: "error", database: "unreachable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
