import { createHmac, randomBytes, timingSafeEqual } from "crypto";

const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Excludes 0/O, 1/I/l
export const PLATFORM_COOKIE_NAME = "coachingos_platform_admin";

/**
 * Generates an easy-to-read, cryptographically random single-use invite code (e.g. `COS-7K9P2M`).
 */
export function generateInviteCode(): string {
  const bytes = randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += INVITE_ALPHABET[bytes[i]! % INVITE_ALPHABET.length];
  }
  return `COS-${suffix}`;
}

/**
 * Normalizes user-entered invite codes (trims whitespace and uppercases).
 */
export function normalizeInviteCode(raw: string): string {
  return raw.trim().replace(/\s+/g, "").toUpperCase();
}

/**
 * Formats a clean Bangla WhatsApp/SMS invitation message with direct pre-filled signup link.
 */
export function formatInviteShareMessage(
  code: string,
  signupUrl: string,
  note?: string | null,
): string {
  const lines = [
    "আসসালামু আলাইকুম,",
    "কোচিংওএস-এ আপনার কোচিং সেন্টার খোলার আমন্ত্রণ লিংক ও কোড নিচে দেওয়া হলো:",
  ];
  if (note) {
    lines.push(`প্রতিষ্ঠান/নোট: ${note}`);
  }
  lines.push(
    "",
    `লিংক: ${signupUrl}`,
    `আমন্ত্রণ কোড: ${code}`,
    "",
    "দ্রষ্টব্য: এই কোডটি শুধুমাত্র একবার একটি কোচিং সেন্টার খোলার জন্য ব্যবহার করা যাবে।",
  );
  return lines.join("\n");
}

/**
 * Derives an HMAC-SHA256 cookie token from PLATFORM_ADMIN_KEY so the raw secret
 * is never stored in the browser cookie.
 */
export function computePlatformSessionSignature(platformKey: string): string {
  return createHmac("sha256", platformKey)
    .update("coachingos-platform-owner-session-v1")
    .digest("hex");
}

/**
 * Constant-time string comparison for secret keys and signatures.
 */
export function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}
