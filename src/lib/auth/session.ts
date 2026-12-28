import { cache } from "react";
import { and, asc, eq, gt, isNull } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { getDb, schema } from "@/db";
import {
  generateSessionToken,
  hashSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_DURATION_MS,
} from "@/lib/auth/session-token";
import type { UserRole } from "@/types/roles";

export interface AuthenticatedMembership {
  centerId: string;
  centerName: string;
  centerSlug: string;
  role: UserRole;
}

export interface AuthenticatedUser {
  sessionId: string;
  profileId: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  mustChangePassword: boolean;
  activeMembership: AuthenticatedMembership | null;
  memberships: AuthenticatedMembership[];
}

/**
 * Creates a server-side session record and sets an HttpOnly, SameSite=Lax cookie.
 */
export async function createSession(profileId: string): Promise<void> {
  const db = getDb();
  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  const reqHeaders = await headers();
  const forwardedFor = reqHeaders.get("x-forwarded-for");
  const ipAddress = forwardedFor?.split(",")[0]?.trim() ?? null;
  const userAgent = reqHeaders.get("user-agent")?.slice(0, 255) ?? null;

  await db.insert(schema.sessions).values({
    profileId,
    tokenHash,
    expiresAt,
    ipAddress,
    userAgent,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/**
 * Reads and verifies the current session cookie against PostgreSQL in a SINGLE SQL query.
 * Wrapped in React `cache()` so multiple server components/guards in the same request
 * never query the database more than once.
 */
export const getCurrentSession = cache(
  async (): Promise<AuthenticatedUser | null> => {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!rawToken || !process.env.DATABASE_URL) {
      return null;
    }

    const tokenHash = hashSessionToken(rawToken);
    const now = new Date();
    const db = getDb();

    const rows = await db
      .select({
        sessionId: schema.sessions.id,
        profileId: schema.profiles.id,
        fullName: schema.profiles.fullName,
        phone: schema.profiles.phone,
        email: schema.profiles.email,
        mustChangePassword: schema.profiles.mustChangePassword,
        profileActive: schema.profiles.isActive,
        centerId: schema.coachingCenters.id,
        centerName: schema.coachingCenters.name,
        centerSlug: schema.coachingCenters.slug,
        role: schema.centerMembers.role,
      })
      .from(schema.sessions)
      .innerJoin(
        schema.profiles,
        eq(schema.sessions.profileId, schema.profiles.id),
      )
      .leftJoin(
        schema.centerMembers,
        and(
          eq(schema.centerMembers.profileId, schema.profiles.id),
          eq(schema.centerMembers.isActive, true),
        ),
      )
      .leftJoin(
        schema.coachingCenters,
        and(
          eq(schema.centerMembers.centerId, schema.coachingCenters.id),
          eq(schema.coachingCenters.isActive, true),
          isNull(schema.coachingCenters.deletedAt),
        ),
      )
      .where(
        and(
          eq(schema.sessions.tokenHash, tokenHash),
          isNull(schema.sessions.revokedAt),
          gt(schema.sessions.expiresAt, now),
        ),
      )
      .orderBy(
        asc(schema.centerMembers.createdAt),
        asc(schema.centerMembers.id),
      );

    const first = rows[0];
    if (!first || !first.profileActive) {
      return null;
    }

    const memberships: AuthenticatedMembership[] = [];
    for (const row of rows) {
      if (row.centerId && row.centerName && row.centerSlug && row.role) {
        memberships.push({
          centerId: row.centerId,
          centerName: row.centerName,
          centerSlug: row.centerSlug,
          role: row.role,
        });
      }
    }

    return {
      sessionId: first.sessionId,
      profileId: first.profileId,
      fullName: first.fullName,
      phone: first.phone,
      email: first.email,
      mustChangePassword: first.mustChangePassword,
      activeMembership: memberships[0] ?? null,
      memberships,
    };
  },
);

/**
 * Revokes the current session in PostgreSQL and clears the session cookie.
 */
export async function revokeCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken && process.env.DATABASE_URL) {
    const tokenHash = hashSessionToken(rawToken);
    const db = getDb();
    await db
      .update(schema.sessions)
      .set({ revokedAt: new Date() })
      .where(eq(schema.sessions.tokenHash, tokenHash));
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}
