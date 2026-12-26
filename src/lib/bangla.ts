const BANGLA_DIGIT_MAP: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

const ENGLISH_DIGIT_MAP: Record<string, string> = {
  "0": "০",
  "1": "১",
  "2": "২",
  "3": "৩",
  "4": "৪",
  "5": "৫",
  "6": "৬",
  "7": "৭",
  "8": "৮",
  "9": "৯",
};

/**
 * Converts Bangla digits (০-৯) to ASCII English digits (0-9).
 */
export function toEnglishDigits(input: string): string {
  return input.replace(/[০-৯]/g, (digit) => BANGLA_DIGIT_MAP[digit] ?? digit);
}

/**
 * Converts ASCII digits (0-9) to Bangla digits (০-৯) for Bangla-first UI display.
 */
export function toBanglaDigits(input: string | number): string {
  return String(input).replace(
    /[0-9]/g,
    (digit) => ENGLISH_DIGIT_MAP[digit] ?? digit,
  );
}

/**
 * Formats a Date into a readable Bangla date string (e.g., "২৬ ডিসেম্বর ২০২৬").
 */
export function formatBanglaDate(date: Date): string {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

/**
 * Formats an ISO date string (`YYYY-MM-DD`) into a readable Bangla date (e.g., "২৭ ডিসেম্বর ২০২৬").
 */
export function formatBanglaIsoDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return toBanglaDigits(isoDate);
  }
  const parsed = new Date(`${isoDate}T12:00:00+06:00`);
  if (Number.isNaN(parsed.getTime())) {
    return toBanglaDigits(isoDate);
  }
  return formatBanglaDate(parsed);
}

/**
 * Formats a Date into a short Bangla time string in Asia/Dhaka (e.g., "৯:৩০ AM" / "সকাল ৯:৩০").
 */
export function formatBanglaTime(date: Date): string {
  return new Intl.DateTimeFormat("bn-BD", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Dhaka",
  }).format(date);
}
