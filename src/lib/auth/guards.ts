import { redirect } from "next/navigation";
import {
  getCurrentSession,
  type AuthenticatedMembership,
  type AuthenticatedUser,
} from "@/lib/auth/session";
import type { UserRole } from "@/types/roles";

export class AuthorizationError extends Error {
  constructor(message = "এই কাজটি করার অনুমতি আপনার নেই") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export interface AuthorizedContext {
  user: AuthenticatedUser;
  membership: AuthenticatedMembership;
}

/**
 * Canonical home path for each CoachingOS user role.
 */
export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "teacher":
      return "/teacher";
    case "guardian":
      return "/guardian";
  }
}

/**
 * Server-side guard: requires a valid authenticated session.
 */
export async function requireAuth(): Promise<AuthenticatedUser> {
  const user = await getCurrentSession();
  if (!user) {
    redirect("/login");
  }
  return user;
}

/**
 * Server-side guard: requires an authenticated user with an active center membership
 * matching one of `allowedRoles`. Redirects unauthorized roles to their own home route.
 */
export async function requireRole(
  allowedRoles: readonly UserRole[],
): Promise<AuthorizedContext> {
  const user = await requireAuth();

  if (user.mustChangePassword) {
    redirect("/change-password");
  }

  const membership = user.activeMembership;
  if (!membership) {
    redirect("/login");
  }

  if (!allowedRoles.includes(membership.role)) {
    redirect(getRoleHomePath(membership.role));
  }

  return { user, membership };
}

/**
 * Defense-in-depth tenant assertion for server actions and service functions.
 * Never trust client-supplied center_id values.
 */
export function assertTenantAccess(
  membership: AuthenticatedMembership,
  targetCenterId: string,
): void {
  if (membership.centerId !== targetCenterId) {
    throw new AuthorizationError("অন্য কোচিং সেন্টারের তথ্য দেখার অনুমতি নেই");
  }
}
