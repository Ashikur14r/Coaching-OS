import { describe, expect, it } from "vitest";
import {
  canUserEditSession,
  computeEditDeadlineAt,
  summarizeAttendance,
} from "@/lib/attendance/rules";
import {
  correctAttendanceSchema,
  submitAttendanceSchema,
} from "@/lib/attendance/validation";

const SAMPLE_UUID = "22222222-2222-4222-8222-222222222222";

describe("Attendance edit-lock rules (Section 3.1)", () => {
  it("computes edit_deadline_at in Asia/Dhaka (+06:00) from batch classEndTime", () => {
    const deadline = computeEditDeadlineAt("2026-12-27", "10:30:00");
    expect(deadline.toISOString()).toBe("2026-12-27T04:30:00.000Z");
  });

  it("falls back to 2 hours after server submission time when classEndTime is null", () => {
    const serverNow = new Date("2026-12-27T04:00:00.000Z");
    const deadline = computeEditDeadlineAt("2026-12-27", null, serverNow);
    expect(deadline.toISOString()).toBe("2026-12-27T06:00:00.000Z");
  });

  it("allows teachers to edit ONLY before or at editDeadlineAt, while admins can edit anytime", () => {
    const deadline = new Date("2026-12-27T04:30:00.000Z");
    const beforeDeadline = new Date("2026-12-27T04:29:59.000Z");
    const afterDeadline = new Date("2026-12-27T04:30:01.000Z");

    expect(canUserEditSession("teacher", deadline, beforeDeadline)).toBe(true);
    expect(canUserEditSession("teacher", deadline, afterDeadline)).toBe(false);

    expect(canUserEditSession("admin", deadline, beforeDeadline)).toBe(true);
    expect(canUserEditSession("admin", deadline, afterDeadline)).toBe(true);

    expect(canUserEditSession("guardian", deadline, beforeDeadline)).toBe(false);
  });
});

describe("Attendance summary & validation", () => {
  it("accurately summarizes present, absent, and percentage", () => {
    const summary = summarizeAttendance([
      { status: "present" },
      { status: "present" },
      { status: "absent" },
      { status: "present" },
    ]);

    expect(summary).toEqual({
      total: 4,
      present: 3,
      absent: 1,
      presentPercentage: 75,
    });
  });

  it("validates submit and correction payloads", () => {
    expect(
      submitAttendanceSchema.safeParse({
        batchId: SAMPLE_UUID,
        sessionDate: "2026-12-27",
        sessionNumber: 1,
        entries: [{ studentId: SAMPLE_UUID, status: "present" }],
      }).success,
    ).toBe(true);

    expect(
      submitAttendanceSchema.safeParse({
        batchId: SAMPLE_UUID,
        sessionDate: "2026-12-27",
        sessionNumber: 1,
        entries: [],
      }).success,
    ).toBe(false);

    expect(
      correctAttendanceSchema.safeParse({
        sessionId: SAMPLE_UUID,
        reason: "শিক্ষার্থী পরে এসেছে",
        entries: [{ studentId: SAMPLE_UUID, status: "present" }],
      }).success,
    ).toBe(true);
  });
});
