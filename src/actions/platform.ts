"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb, schema } from "@/db";
import {
  createPlatformSessionToken,
  generateInviteCode,
  PLATFORM_COOKIE_NAME,
  PLATFORM_SESSION_TTL_MS,
  safeStringEqual,
  verifyPlatformSessionToken,
} from "@/lib/auth/invite";
import {
  checkPersistentRateLimit,
  resetPersistentRateLimit,
} from "@/lib/auth/rate-limit";
import { toEnglishDigits } from "@/lib/bangla";

export interface PlatformActionState {
  error?: string;
  success?: string;
  createdInvite?: {
    code: string;
    note: string | null;
    signupUrl: string;
  };
}

function getAppBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
}

/**
 * Verifies whether the current request has a valid Platform Owner cookie.
 */
export async function isPlatformAdminSession(): Promise<boolean> {
  const secret = process.env.PLATFORM_ADMIN_KEY;
  if (!secret || secret.length < 8) {
    return false;
  }

  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(PLATFORM_COOKIE_NAME)?.value;
  if (!cookieVal) return false;

  return verifyPlatformSessionToken(cookieVal, secret);
}

export async function platformLoginAction(
  _prev: PlatformActionState,
  formData: FormData,
): Promise<PlatformActionState> {
  const secret = process.env.PLATFORM_ADMIN_KEY;
  if (!secret || secret.length < 8) {
    return {
      error:
        "PLATFORM_ADMIN_KEY এখনো সেট করা হয়নি। Vercel / .env.local-এ PLATFORM_ADMIN_KEY যোগ করুন।",
    };
  }

  const reqHeaders = await headers();
  const ip =
    reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rateKey = `platform-login:${ip}`;
  const limit = await checkPersistentRateLimit(rateKey, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return {
      error: "অনেকবার ভুল চেষ্টা করা হয়েছে। অনুগ্রহ করে ১৫ মিনিট পর চেষ্টা করুন।",
    };
  }

  const submittedKey = String(formData.get("platformKey") ?? "").trim();
  if (!submittedKey || !safeStringEqual(submittedKey, secret)) {
    return { error: "সিকিউরিটি কী সঠিক নয়।" };
  }

  await resetPersistentRateLimit(rateKey);
  const token = createPlatformSessionToken(secret);
  const cookieStore = await cookies();
  cookieStore.set(PLATFORM_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/platform",
    maxAge: Math.floor(PLATFORM_SESSION_TTL_MS / 1000),
  });

  redirect("/platform/invites");
}

export async function platformLogoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete({ name: PLATFORM_COOKIE_NAME, path: "/platform" });
  redirect("/platform/invites");
}

const createInviteSchema = z.object({
  note: z
    .string()
    .trim()
    .max(150, "নোট খুব বড় হয়েছে")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  expiryDays: z
    .string()
    .trim()
    .optional()
    .transform((v) => {
      if (!v) return null;
      const n = Number.parseInt(toEnglishDigits(v), 10);
      return Number.isInteger(n) && n >= 1 && n <= 365 ? n : null;
    }),
});

export async function createInviteCodeAction(
  _prev: PlatformActionState,
  formData: FormData,
): Promise<PlatformActionState> {
  const authorized = await isPlatformAdminSession();
  if (!authorized) {
    return { error: "অনুমতি নেই। আগে প্ল্যাটফর্ম কী দিয়ে লগইন করুন।" };
  }

  const parsed = createInviteSchema.safeParse({
    note: String(formData.get("note") ?? ""),
    expiryDays: String(formData.get("expiryDays") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "তথ্য সঠিক নয়।" };
  }

  const db = getDb();
  const code = generateInviteCode();
  const expiresAt = parsed.data.expiryDays
    ? new Date(Date.now() + parsed.data.expiryDays * 24 * 60 * 60 * 1000)
    : null;

  await db.insert(schema.centerInvites).values({
    code,
    note: parsed.data.note,
    expiresAt,
  });

  revalidatePath("/platform/invites");

  const signupUrl = `${getAppBaseUrl()}/signup?code=${encodeURIComponent(code)}`;
  return {
    success: "নতুন এককালীন আমন্ত্রণ কোড তৈরি হয়েছে ✓",
    createdInvite: {
      code,
      note: parsed.data.note,
      signupUrl,
    },
  };
}

export async function revokeInviteCodeAction(
  formData: FormData,
): Promise<void> {
  const authorized = await isPlatformAdminSession();
  if (!authorized) return;

  const inviteId = String(formData.get("inviteId") ?? "");
  if (!inviteId) return;

  const db = getDb();
  await db
    .update(schema.centerInvites)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(schema.centerInvites.id, inviteId),
        isNull(schema.centerInvites.usedAt),
        isNull(schema.centerInvites.revokedAt),
      ),
    );

  revalidatePath("/platform/invites");
}

/**
 * Permanently deletes an UNUSED (available, revoked, or expired) invite code.
 * Used invite codes are never deleted so onboarding history remains intact.
 */
export async function deleteInviteCodeAction(
  formData: FormData,
): Promise<void> {
  const authorized = await isPlatformAdminSession();
  if (!authorized) return;

  const inviteId = String(formData.get("inviteId") ?? "");
  if (!inviteId) return;

  const db = getDb();
  await db
    .delete(schema.centerInvites)
    .where(
      and(
        eq(schema.centerInvites.id, inviteId),
        isNull(schema.centerInvites.usedAt),
      ),
    );

  revalidatePath("/platform/invites");
}
