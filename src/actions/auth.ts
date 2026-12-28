"use server";

import { and, asc, eq, gt, isNull, ne, or } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, schema } from "@/db";
import { getRoleHomePath } from "@/lib/auth/guards";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  checkPersistentRateLimit,
  resetPersistentRateLimit,
} from "@/lib/auth/rate-limit";
import {
  createSession,
  getCurrentSession,
  revokeCurrentSession,
} from "@/lib/auth/session";
import {
  changePasswordSchema,
  loginInputSchema,
  ownerSignupSchema,
} from "@/lib/auth/validation";
import { normalizeBangladeshPhone } from "@/lib/phone";

export interface AuthActionState {
  error?: string;
  fieldErrors?: Record<string, string>;
}

function generateCenterSlug(centerName: string): string {
  const asciiBase = centerName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  const suffix = Math.random().toString(36).slice(2, 8);
  return asciiBase ? `${asciiBase}-${suffix}` : `center-${suffix}`;
}

async function getClientIp(): Promise<string> {
  const reqHeaders = await headers();
  const forwarded = reqHeaders.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() ?? "unknown";
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const raw = {
    method: String(formData.get("method") ?? "phone"),
    identifier: String(formData.get("identifier") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = loginInputSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { fieldErrors };
  }

  const normalizedIdentifier =
    parsed.data.method === "phone"
      ? normalizeBangladeshPhone(parsed.data.identifier)
      : parsed.data.identifier.toLowerCase();

  if (!normalizedIdentifier) {
    return {
      fieldErrors: {
        identifier: "সঠিক মোবাইল নম্বর বা ইমেইল দিন",
      },
    };
  }

  const ip = await getClientIp();
  const ipRateLimitKey = `login-ip:${ip}`;
  const rateLimitKey = `login:${ip}:${normalizedIdentifier}`;
  const [ipRateCheck, accountRateCheck] = await Promise.all([
    checkPersistentRateLimit(ipRateLimitKey, 30, 15 * 60 * 1000),
    checkPersistentRateLimit(rateLimitKey, 10, 15 * 60 * 1000),
  ]);
  if (!ipRateCheck.allowed || !accountRateCheck.allowed) {
    return {
      error:
        "অনেকবার ভুল চেষ্টা করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
    };
  }

  if (!process.env.DATABASE_URL) {
    return {
      error:
        "ডাটাবেজ এখনো সংযুক্ত হয়নি। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।",
    };
  }

  const db = getDb();
  const [profile] = await db
    .select({
      id: schema.profiles.id,
      passwordHash: schema.profiles.passwordHash,
      isActive: schema.profiles.isActive,
      mustChangePassword: schema.profiles.mustChangePassword,
    })
    .from(schema.profiles)
    .where(
      parsed.data.method === "phone"
        ? eq(schema.profiles.phone, normalizedIdentifier)
        : eq(schema.profiles.email, normalizedIdentifier),
    )
    .limit(1);

  if (!profile) {
    return { error: "মোবাইল নম্বর/ইমেইল বা পাসওয়ার্ড সঠিক নয়।" };
  }

  const isPasswordValid = await verifyPassword(
    parsed.data.password,
    profile.passwordHash,
  );
  if (!isPasswordValid) {
    return { error: "মোবাইল নম্বর/ইমেইল বা পাসওয়ার্ড সঠিক নয়।" };
  }

  if (!profile.isActive) {
    return {
      error:
        "আপনার অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে। কোচিং সেন্টারের পরিচালকের সাথে যোগাযোগ করুন।",
    };
  }

  const [membership] = await db
    .select({
      role: schema.centerMembers.role,
    })
    .from(schema.centerMembers)
    .innerJoin(
      schema.coachingCenters,
      eq(schema.centerMembers.centerId, schema.coachingCenters.id),
    )
    .where(
      and(
        eq(schema.centerMembers.profileId, profile.id),
        eq(schema.centerMembers.isActive, true),
        eq(schema.coachingCenters.isActive, true),
        isNull(schema.coachingCenters.deletedAt),
      ),
    )
    .orderBy(
      asc(schema.centerMembers.createdAt),
      asc(schema.centerMembers.id),
    )
    .limit(1);

  if (!membership) {
    return {
      error:
        "আপনার অ্যাকাউন্টে কোনো সক্রিয় কোচিং সেন্টার যুক্ত নেই। পরিচালকের সাথে যোগাযোগ করুন।",
    };
  }

  await resetPersistentRateLimit(rateLimitKey);
  await createSession(profile.id);

  if (profile.mustChangePassword) {
    redirect("/change-password");
  }

  redirect(getRoleHomePath(membership.role));
}

export async function ownerSignupAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const raw = {
    inviteCode: String(formData.get("inviteCode") ?? ""),
    fullName: String(formData.get("fullName") ?? ""),
    centerName: String(formData.get("centerName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = ownerSignupSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { fieldErrors };
  }

  const normalizedPhone = normalizeBangladeshPhone(parsed.data.phone);
  if (!normalizedPhone) {
    return {
      fieldErrors: {
        phone: "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন",
      },
    };
  }

  const ip = await getClientIp();
  const rateCheck = await checkPersistentRateLimit(
    `signup:${ip}`,
    5,
    30 * 60 * 1000,
  );
  if (!rateCheck.allowed) {
    return {
      error:
        "অনেকবার রেজিস্ট্রেশন চেষ্টা করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
    };
  }

  if (!process.env.DATABASE_URL) {
    return {
      error:
        "ডাটাবেজ এখনো সংযুক্ত হয়নি। আগে .env.local ফাইলে Neon DATABASE_URL দিন।",
    };
  }

  const db = getDb();

  const existing = await db
    .select({ id: schema.profiles.id })
    .from(schema.profiles)
    .where(
      parsed.data.email
        ? or(
            eq(schema.profiles.phone, normalizedPhone),
            eq(schema.profiles.email, parsed.data.email),
          )
        : eq(schema.profiles.phone, normalizedPhone),
    )
    .limit(1);

  if (existing.length > 0) {
    return {
      error:
        "এই মোবাইল নম্বর বা ইমেইল দিয়ে আগেই একটি অ্যাকাউন্ট খোলা আছে। অনুগ্রহ করে লগইন করুন।",
    };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const slug = generateCenterSlug(parsed.data.centerName);
  const now = new Date();

  let createdProfileId: string;
  try {
    createdProfileId = await db.transaction(async (tx) => {
      const [newProfile] = await tx
        .insert(schema.profiles)
        .values({
          fullName: parsed.data.fullName,
          phone: normalizedPhone,
          email: parsed.data.email ?? null,
          passwordHash,
          mustChangePassword: false,
          isActive: true,
        })
        .returning({ id: schema.profiles.id });

      if (!newProfile) {
        throw new Error("Failed to create owner profile");
      }

      const [newCenter] = await tx
        .insert(schema.coachingCenters)
        .values({
          name: parsed.data.centerName,
          slug,
          phone: normalizedPhone,
          ownerProfileId: newProfile.id,
          isActive: true,
        })
        .returning({ id: schema.coachingCenters.id });

      if (!newCenter) {
        throw new Error("Failed to create coaching center");
      }

      // Atomically claim the single-use invite code inside the same transaction.
      // Prevents race conditions: at most ONE coaching center can ever redeem a code.
      const [claimedInvite] = await tx
        .update(schema.centerInvites)
        .set({
          usedAt: now,
          usedByCenterId: newCenter.id,
        })
        .where(
          and(
            eq(schema.centerInvites.code, parsed.data.inviteCode),
            isNull(schema.centerInvites.usedAt),
            isNull(schema.centerInvites.revokedAt),
            or(
              isNull(schema.centerInvites.expiresAt),
              gt(schema.centerInvites.expiresAt, now),
            ),
          ),
        )
        .returning({ id: schema.centerInvites.id });

      if (!claimedInvite) {
        throw new Error("INVALID_OR_USED_INVITE");
      }

      await tx.insert(schema.centerMembers).values({
        centerId: newCenter.id,
        profileId: newProfile.id,
        role: "admin",
        isActive: true,
      });

      return newProfile.id;
    });
  } catch (err) {
    if (err instanceof Error && err.message === "INVALID_OR_USED_INVITE") {
      return {
        fieldErrors: {
          inviteCode:
            "আমন্ত্রণ কোডটি সঠিক নয়, মেয়াদোত্তীর্ণ অথবা ইতিমধ্যে ব্যবহৃত হয়েছে।",
        },
      };
    }
    throw err;
  }

  await createSession(createdProfileId);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await revokeCurrentSession();
  redirect("/login");
}

export async function changePasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }

  const raw = {
    currentPassword: String(formData.get("currentPassword") ?? ""),
    newPassword: String(formData.get("newPassword") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };

  const parsed = changePasswordSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { fieldErrors };
  }

  const db = getDb();
  const [profile] = await db
    .select({ passwordHash: schema.profiles.passwordHash })
    .from(schema.profiles)
    .where(eq(schema.profiles.id, session.profileId))
    .limit(1);

  if (!profile) {
    redirect("/login");
  }

  const isCurrentValid = await verifyPassword(
    parsed.data.currentPassword,
    profile.passwordHash,
  );
  if (!isCurrentValid) {
    return {
      fieldErrors: {
        currentPassword: "বর্তমান পাসওয়ার্ডটি সঠিক নয়",
      },
    };
  }

  const newPasswordHash = await hashPassword(parsed.data.newPassword);
  const now = new Date();
  await db.transaction(async (tx) => {
    await tx
      .update(schema.profiles)
      .set({
        passwordHash: newPasswordHash,
        mustChangePassword: false,
        updatedAt: now,
      })
      .where(eq(schema.profiles.id, session.profileId));

    // Revoke all other active sessions on password change (consistent with admin reset)
    await tx
      .update(schema.sessions)
      .set({ revokedAt: now })
      .where(
        and(
          eq(schema.sessions.profileId, session.profileId),
          ne(schema.sessions.id, session.sessionId),
          isNull(schema.sessions.revokedAt),
        ),
      );
  });

  const target = session.activeMembership
    ? getRoleHomePath(session.activeMembership.role)
    : "/";
  redirect(target);
}
