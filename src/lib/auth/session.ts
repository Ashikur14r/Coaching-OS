import { and, eq, gt, isNull } from "drizzle-orm";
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
 * Reads and verifies the current session cookie against PostgreSQL.
 * Never returns password hashes or internal tokens.
 */
export async function getCurrentSession(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!rawToken || !process.env.DATABASE_URL) {
    return null;
  }

  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const db = getDb();

  const [sessionRow] = await db
    .select({
      sessionId: schema.sessions.id,
      profileId: schema.profiles.id,
      fullName: schema.profiles.fullName,
      phone: schema.profiles.phone,
      email: schema.profiles.email,
      mustChangePassword: schema.profiles.mustChangePassword,
      isActive: schema.profiles.isActive,
    })
    .from(schema.sessions)
    .innerJoin(
      schema.profiles,
      eq(schema.sessions.profileId, schema.profiles.id),
    )
    .where(
      and(
        eq(schema.sessions.tokenHash, tokenHash),
        isNull(schema.sessions.revokedAt),
        gt(schema.sessions.expiresAt, now),
      ),
    )
    .limit(1);

  if (!sessionRow || !sessionRow.isActive) {
    return null;
  }

  const membershipRows = await db
    .select({
      centerId: schema.coachingCenters.id,
      centerName: schema.coachingCenters.name,
      centerSlug: schema.coachingCenters.slug,
      role: schema.centerMembers.role,
    })
    .from(schema.centerMembers)
    .innerJoin(
      schema.coachingCenters,
      eq(schema.centerMembers.centerId, schema.coachingCenters.id),
    )
    .where(
      and(
        eq(schema.centerMembers.profileId, sessionRow.profileId),
        eq(schema.centerMembers.isActive, true),
        eq(schema.coachingCenters.isActive, true),
        isNull(schema.coachingCenters.deletedAt),
      ),
    );

  const memberships: AuthenticatedMembership[] = membershipRows.map((row) => ({
    centerId: row.centerId,
    centerName: row.centerName,
    centerSlug: row.centerSlug,
    role: row.role,
  }));

  return {
    sessionId: sessionRow.sessionId,
    profileId: sessionRow.profileId,
    fullName: sessionRow.fullName,
    phone: sessionRow.phone,
    email: sessionRow.email,
    mustChangePassword: sessionRow.mustChangePassword,
    activeMembership: memberships[0] ?? null,
    memberships,
  };
}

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
