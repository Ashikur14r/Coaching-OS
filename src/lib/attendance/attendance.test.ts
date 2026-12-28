import { describe, expect, it } from "vitest";
import {
  canSubmitAttendanceForDate,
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

  it("allows editing ONLY on the same Dhaka calendar day (and before deadline for teachers)", () => {
    const deadline = new Date("2026-12-27T04:30:00.000Z"); // 10:30 AM Dhaka on 2026-12-27
    const beforeDeadline = new Date("2026-12-27T04:29:59.000Z");
    const afterDeadlineSameDay = new Date("2026-12-27T04:30:01.000Z");
    const nextDay = new Date("2026-12-28T04:00:00.000Z");

    expect(
      canUserEditSession("teacher", deadline, beforeDeadline, "2026-12-27"),
    ).toBe(true);
    expect(
      canUserEditSession(
        "teacher",
        deadline,
        afterDeadlineSameDay,
        "2026-12-27",
      ),
    ).toBe(false);

    // Same day: admin can edit even after class deadline
    expect(
      canUserEditSession("admin", deadline, afterDeadlineSameDay, "2026-12-27"),
    ).toBe(true);

    // Different day: NOBODY (neither teacher nor admin) can edit
    expect(canUserEditSession("admin", deadline, nextDay, "2026-12-27")).toBe(
      false,
    );
    expect(canUserEditSession("teacher", deadline, nextDay, "2026-12-27")).toBe(
      false,
    );

    expect(
      canUserEditSession("guardian", deadline, beforeDeadline, "2026-12-27"),
    ).toBe(false);
  });

  it("allows taking new attendance ONLY on the same Dhaka calendar day", () => {
    const todayDhaka = new Date("2026-12-27T04:00:00.000Z"); // 10:00 AM Dhaka on 2026-12-27
    expect(canSubmitAttendanceForDate("2026-12-27", todayDhaka)).toBe(true);
    expect(canSubmitAttendanceForDate("2026-12-26", todayDhaka)).toBe(false);
    expect(canSubmitAttendanceForDate("2026-12-28", todayDhaka)).toBe(false);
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
