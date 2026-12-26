import { toEnglishDigits } from "./bangla";

const BD_MOBILE_REGEX = /^\+8801[3-9]\d{8}$/;

/**
 * Normalizes Bangladesh mobile numbers into strict E.164 format (`+8801XXXXXXXXX`).
 * Handles Bangla digits (০-৯), spaces, hyphens, parentheses, and `01...`, `8801...`, `+8801...`.
 *
 * Returns `null` if the input is not a valid Bangladesh mobile number.
 */
export function normalizeBangladeshPhone(rawInput: string): string | null {
  const ascii = toEnglishDigits(rawInput).trim();
  const cleaned = ascii.replace(/[\s\-().]/g, "");

  let normalized: string;
  if (cleaned.startsWith("+8801")) {
    normalized = cleaned;
  } else if (cleaned.startsWith("8801")) {
    normalized = `+${cleaned}`;
  } else if (cleaned.startsWith("01")) {
    normalized = `+88${cleaned}`;
  } else {
    return null;
  }

  return BD_MOBILE_REGEX.test(normalized) ? normalized : null;
}

/**
 * Formats a normalized `+8801XXXXXXXXX` number into local display format `01XXX-XXXXXX`.
 */
export function formatLocalBangladeshPhone(normalizedPhone: string): string {
  if (!BD_MOBILE_REGEX.test(normalizedPhone)) {
    return normalizedPhone;
  }
  const local = normalizedPhone.slice(3); // 01XXXXXXXXX
  return `${local.slice(0, 5)}-${local.slice(5)}`;
}
