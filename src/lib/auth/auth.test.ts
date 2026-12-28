import { describe, expect, it } from "vitest";
import {
  computePlatformSessionSignature,
  createPlatformSessionToken,
  generateInviteCode,
  normalizeInviteCode,
  safeStringEqual,
  verifyPlatformSessionToken,
} from "@/lib/auth/invite";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  generateSessionToken,
  hashSessionToken,
} from "@/lib/auth/session-token";
import { checkRateLimit, resetRateLimit } from "@/lib/auth/rate-limit";
import {
  changePasswordSchema,
  loginInputSchema,
  ownerSignupSchema,
} from "@/lib/auth/validation";
import {
  assertTenantAccess,
  AuthorizationError,
  getRoleHomePath,
} from "@/lib/auth/guards";

describe("password hashing (scrypt)", () => {
  it("hashes and verifies a valid password with unique salts", async () => {
    const hash1 = await hashPassword("Coaching@2026");
    const hash2 = await hashPassword("Coaching@2026");

    expect(hash1).not.toBe(hash2);
    expect(await verifyPassword("Coaching@2026", hash1)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash1)).toBe(false);
  });

  it("safely rejects malformed password hashes", async () => {
    expect(await verifyPassword("anything", "not-a-valid-hash")).toBe(false);
    expect(await verifyPassword("anything", "bcrypt$abc$def")).toBe(false);
  });
});

describe("session token generation & hashing", () => {
  it("generates unique tokens and deterministic SHA-256 hashes", () => {
    const t1 = generateSessionToken();
    const t2 = generateSessionToken();

    expect(t1).not.toBe(t2);
    expect(t1.length).toBeGreaterThanOrEqual(32);
    expect(hashSessionToken(t1)).toBe(hashSessionToken(t1));
    expect(hashSessionToken(t1)).not.toBe(hashSessionToken(t2));
  });
});

describe("auth rate limiter", () => {
  it("allows requests within limit and blocks once exceeded", () => {
    const key = "test:login:user1";
    resetRateLimit(key);

    const t0 = 1_000_000;
    expect(checkRateLimit(key, 3, 60_000, t0).allowed).toBe(true);
    expect(checkRateLimit(key, 3, 60_000, t0 + 100).allowed).toBe(true);
    expect(checkRateLimit(key, 3, 60_000, t0 + 200).allowed).toBe(true);

    const blocked = checkRateLimit(key, 3, 60_000, t0 + 300);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);

    // After window passes, allowed again
    expect(checkRateLimit(key, 3, 60_000, t0 + 61_000).allowed).toBe(true);
    resetRateLimit(key);
  });
});

describe("auth input validation (Bangla-first)", () => {
  it("accepts phone login with Bangla digits and rejects invalid phone", () => {
    expect(
      loginInputSchema.safeParse({
        method: "phone",
        identifier: "০১৭১২৩৪৫৬৭৮",
        password: "secret",
      }).success,
    ).toBe(true);

    expect(
      loginInputSchema.safeParse({
        method: "phone",
        identifier: "12345",
        password: "secret",
      }).success,
    ).toBe(false);
  });

  it("accepts email login and rejects invalid email", () => {
    expect(
      loginInputSchema.safeParse({
        method: "email",
        identifier: "Teacher@Example.com",
        password: "secret",
      }).success,
    ).toBe(true);

    expect(
      loginInputSchema.safeParse({
        method: "email",
        identifier: "not-an-email",
        password: "secret",
      }).success,
    ).toBe(false);
  });

  it("validates owner signup with required inviteCode and password confirmation", () => {
    expect(
      ownerSignupSchema.safeParse({
        inviteCode: "cos-7k9p2m",
        fullName: "রহিম উদ্দিন",
        centerName: "প্রতিভা কোচিং",
        phone: "01712345678",
        email: "",
        password: "StrongPassword123",
      }).success,
    ).toBe(true);

    expect(
      ownerSignupSchema.safeParse({
        inviteCode: "",
        fullName: "রহিম উদ্দিন",
        centerName: "প্রতিভা কোচিং",
        phone: "01712345678",
        password: "StrongPassword123",
      }).success,
    ).toBe(false);

    expect(
      changePasswordSchema.safeParse({
        currentPassword: "oldPassword",
        newPassword: "newPassword123",
        confirmPassword: "mismatchPassword",
      }).success,
    ).toBe(false);
  });

  it("generates unambiguous invite codes and HMAC platform signatures", () => {
    const code = generateInviteCode();
    expect(code).toMatch(/^COS-[A-Z2-9]{6}$/);
    expect(normalizeInviteCode("  cos-7k9p2m  ")).toBe("COS-7K9P2M");

    const sig1 = computePlatformSessionSignature("super-secret-key-123");
    const sig2 = computePlatformSessionSignature("super-secret-key-123");
    expect(safeStringEqual(sig1, sig2)).toBe(true);
    expect(safeStringEqual(sig1, "wrong-signature")).toBe(false);

    const now = 1_700_000_000_000;
    const token = createPlatformSessionToken("super-secret-key-123", now, 60_000);
    expect(verifyPlatformSessionToken(token, "super-secret-key-123", now + 10_000)).toBe(true);
    expect(verifyPlatformSessionToken(token, "wrong-key", now + 10_000)).toBe(false);
    expect(verifyPlatformSessionToken(token, "super-secret-key-123", now + 60_001)).toBe(false);
  });
});

describe("role routing and multi-tenant isolation guards", () => {
  it("maps each role to its canonical route", () => {
    expect(getRoleHomePath("admin")).toBe("/admin");
    expect(getRoleHomePath("teacher")).toBe("/teacher");
    expect(getRoleHomePath("guardian")).toBe("/guardian");
  });

  it("blocks cross-center access with AuthorizationError", () => {
    const centerAMembership = {
      centerId: "center-a",
      centerName: "Center A",
      centerSlug: "center-a",
      role: "admin" as const,
    };

    expect(() => assertTenantAccess(centerAMembership, "center-a")).not.toThrow();
    expect(() => assertTenantAccess(centerAMembership, "center-b")).toThrow(
      AuthorizationError,
    );
  });
});
