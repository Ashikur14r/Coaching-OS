import { toBanglaDigits } from "@/lib/bangla";
import { getDhakaTodayIso } from "@/lib/attendance/rules";

const BANGLA_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
] as const;

export interface MonthRange {
  yearMonth: string;
  startDate: string;
  endDate: string;
  banglaLabel: string;
}

/**
 * Resolves a `YYYY-MM` string (defaulting to current Asia/Dhaka month) into
 * inclusive start/end ISO dates and a human-readable Bangla month label.
 */
export function resolveMonthRange(rawYearMonth?: string): MonthRange {
  const fallback = getDhakaTodayIso().slice(0, 7);
  const yearMonth =
    rawYearMonth && /^\d{4}-(0[1-9]|1[0-2])$/.test(rawYearMonth)
      ? rawYearMonth
      : fallback;

  const [yearStr, monthStr] = yearMonth.split("-");
  const year = Number.parseInt(yearStr ?? "2026", 10);
  const month = Number.parseInt(monthStr ?? "1", 10);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const startDate = `${yearMonth}-01`;
  const endDate = `${yearMonth}-${String(lastDay).padStart(2, "0")}`;
  const monthName = BANGLA_MONTHS[month - 1] ?? "";
  const banglaLabel = `${monthName} ${toBanglaDigits(year)}`;

  return { yearMonth, startDate, endDate, banglaLabel };
}

/**
 * Generates a plain, encouraging Bangla attendance explanation for guardians
 * instead of relying on raw percentages alone (Section 5.4).
 */
export function describeAttendanceInBangla(
  presentDays: number,
  totalDays: number,
): string {
  if (totalDays === 0) {
    return "এই মাসে এখনো কোনো ক্লাসের হাজিরা যুক্ত হয়নি।";
  }

  const pct = Math.round((presentDays / totalDays) * 100);
  const base = `মোট ${toBanglaDigits(totalDays)}টি ক্লাসের মধ্যে ${toBanglaDigits(presentDays)}টিতে উপস্থিত ছিল (${toBanglaDigits(pct)}%)।`;

  if (pct >= 85) {
    return `${base} ক্লাসে উপস্থিতি খুবই ভালো এবং নিয়মিত।`;
  }
  if (pct >= 70) {
    return `${base} উপস্থিতি মোটামুটি ভালো, আরও একটু নিয়মিত হলে ভালো হবে।`;
  }
  return `${base} অনুপস্থিতি বেশি হয়েছে — নিয়মিত ক্লাসে আসার দিকে খেয়াল রাখা প্রয়োজন।`;
}

/**
 * Generates a plain Bangla summary of exam performance.
 */
export function describeExamPerformanceInBangla(
  totalObtained: number,
  totalMax: number,
): string {
  if (totalMax <= 0) {
    return "এখনো নম্বর যুক্ত হয়নি।";
  }

  const pct = Math.round((totalObtained / totalMax) * 100);
  const base = `মোট ${toBanglaDigits(totalMax)} নম্বরের মধ্যে ${toBanglaDigits(Number(totalObtained.toFixed(2)))} পেয়েছে (${toBanglaDigits(pct)}%)।`;

  if (pct >= 80) {
    return `${base} ফলাফল চমৎকার হয়েছে!`;
  }
  if (pct >= 60) {
    return `${base} ফলাফল ভালো, নিয়মিত চর্চায় আরও ভালো করবে।`;
  }
  if (pct >= 40) {
    return `${base} পড়াশোনায় আরও মনোযোগ ও অনুশীলন প্রয়োজন।`;
  }
  return `${base} দুর্বল বিষয়গুলোতে শিক্ষকের সাথে কথা বলে অতিরিক্ত যত্ন নেওয়া জরুরি।`;
}
