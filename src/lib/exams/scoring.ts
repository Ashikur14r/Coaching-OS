import { toEnglishDigits } from "@/lib/bangla";

export interface ParsedMarkResult {
  valid: boolean;
  value: string | null;
  error?: string;
}

/**
 * Parses and validates a student's obtained mark against the subject's `maxMarks`.
 * Supports Bangla digits (`০-৯`), decimals up to 2 places, and absent state.
 */
export function parseAndValidateMark(
  rawMarks: string,
  isAbsent: boolean,
  maxMarks: number,
): ParsedMarkResult {
  if (isAbsent) {
    return { valid: true, value: null };
  }

  const trimmed = toEnglishDigits(rawMarks).trim();
  if (trimmed === "") {
    return { valid: true, value: null };
  }

  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return {
      valid: false,
      value: null,
      error: "সঠিক সংখ্যা লিখুন (সর্বোচ্চ ২ দশমিক ঘর)",
    };
  }

  const numeric = Number(trimmed);
  if (Number.isNaN(numeric) || numeric < 0) {
    return {
      valid: false,
      value: null,
      error: "নম্বর ঋণাত্মক হতে পারবে না",
    };
  }

  if (numeric > maxMarks) {
    return {
      valid: false,
      value: null,
      error: `নম্বর পূর্ণমান (${maxMarks})-এর বেশি হতে পারবে না`,
    };
  }

  return { valid: true, value: numeric.toFixed(2) };
}

export type MarkOutcome = "passed" | "failed" | "absent" | "pending";

/**
 * Evaluates a student's subject result in plain domain terms for visual badges.
 */
export function evaluateMarkOutcome(
  obtainedMarks: string | number | null,
  isAbsent: boolean,
  passMarks: number | null,
): MarkOutcome {
  if (isAbsent) return "absent";
  if (obtainedMarks === null || obtainedMarks === "") return "pending";

  const score = Number(obtainedMarks);
  if (Number.isNaN(score)) return "pending";
  if (passMarks === null) return "passed";
  return score >= passMarks ? "passed" : "failed";
}

/**
 * Formats decimal marks cleanly (e.g. "85.00" -> "85", "85.50" -> "85.5").
 */
export function formatCleanMarks(value: string | number | null): string {
  if (value === null || value === "") return "—";
  const num = Number(value);
  if (Number.isNaN(num)) return "—";
  return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(2)));
}
