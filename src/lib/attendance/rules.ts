import type { UserRole } from "@/types/roles";

export type AttendanceStatus = "present" | "absent";

/**
 * Returns today's date in YYYY-MM-DD format in Asia/Dhaka (+06:00) timezone.
 */
export function getDhakaTodayIso(now: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now);
}

/**
 * Computes the server-enforced `edit_deadline_at` timestamp for an attendance session.
 * - If the batch has a `classEndTime` (HH:MM or HH:MM:SS), deadline is that exact time
 *   on `sessionDate` in Asia/Dhaka (+06:00).
 * - If `classEndTime` is not set, defaults to 2 hours after `serverNow` so teachers
 *   have a clean window to fix typos during/right after class.
 */
export function computeEditDeadlineAt(
  sessionDate: string,
  classEndTime: string | null,
  serverNow: Date = new Date(),
): Date {
  if (classEndTime) {
    const hhmm = classEndTime.slice(0, 5);
    if (/^\d{2}:\d{2}$/.test(hhmm)) {
      const parsed = new Date(`${sessionDate}T${hhmm}:00+06:00`);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed;
      }
    }
  }

  // Fallback when batch has no default end time configured: 2 hours from submission
  return new Date(serverNow.getTime() + 2 * 60 * 60 * 1000);
}

/**
 * Enforces that new attendance can ONLY be taken on the same calendar day (Asia/Dhaka).
 * Past or future dates cannot be submitted.
 */
export function canSubmitAttendanceForDate(
  sessionDate: string,
  serverNow: Date = new Date(),
): boolean {
  return sessionDate === getDhakaTodayIso(serverNow);
}

/**
 * Enforces the attendance edit-lock rules:
 * - Attendance can ONLY be edited on the SAME calendar day (Asia/Dhaka) as `sessionDate`.
 *   Once the day passes, neither Teacher nor Admin can modify historical attendance.
 * - On the same day: Admins can edit anytime; Teachers can edit until `editDeadlineAt`.
 * - Guardians can never edit attendance.
 */
export function canUserEditSession(
  role: UserRole,
  editDeadlineAt: Date,
  serverNow: Date = new Date(),
  sessionDate?: string,
): boolean {
  if (sessionDate && sessionDate !== getDhakaTodayIso(serverNow)) {
    return false;
  }

  if (role === "admin") {
    return true;
  }
  if (role === "teacher") {
    return serverNow.getTime() <= editDeadlineAt.getTime();
  }
  return false;
}

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  presentPercentage: number;
}

export function summarizeAttendance(
  records: ReadonlyArray<{ status: AttendanceStatus }>,
): AttendanceSummary {
  const total = records.length;
  let present = 0;
  for (const record of records) {
    if (record.status === "present") {
      present += 1;
    }
  }
  const absent = total - present;
  const presentPercentage = total === 0 ? 0 : Math.round((present / total) * 100);

  return { total, present, absent, presentPercentage };
}
