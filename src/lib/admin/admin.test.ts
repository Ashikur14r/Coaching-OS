import { describe, expect, it } from "vitest";
import { formatLoginShareMessage } from "@/lib/admin/login-copy";
import {
  createBatchSchema,
  createGuardianSchema,
  createStudentSchema,
  createTeacherSchema,
} from "@/lib/admin/validation";

const SAMPLE_UUID = "11111111-1111-4111-8111-111111111111";

describe("Admin validation schemas", () => {
  it("validates batch times and rejects end time before start time", () => {
    expect(
      createBatchSchema.safeParse({
        classId: SAMPLE_UUID,
        name: "সকাল ব্যাচ",
        defaultStartTime: "08:00",
        defaultEndTime: "09:30",
      }).success,
    ).toBe(true);

    expect(
      createBatchSchema.safeParse({
        classId: SAMPLE_UUID,
        name: "সকাল ব্যাচ",
        defaultStartTime: "10:00",
        defaultEndTime: "09:00",
      }).success,
    ).toBe(false);
  });

  it("normalizes Bangla roll number in student registration", () => {
    const result = createStudentSchema.safeParse({
      fullName: "তানভীর আহমেদ",
      rollNumber: "১০৫",
      classId: SAMPLE_UUID,
      batchId: SAMPLE_UUID,
      admissionDate: "2026-12-27",
      status: "active",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.rollNumber).toBe("105");
    }
  });

  it("normalizes Bangla phone numbers for teacher and guardian creation", () => {
    const teacher = createTeacherSchema.safeParse({
      fullName: "কামরুল হাসান",
      phone: "০১৭১২-৩৪৫৬৭৮",
      initialPassword: "TempPass1",
    });
    expect(teacher.success).toBe(true);
    if (teacher.success) {
      expect(teacher.data.phone).toBe("+8801712345678");
    }

    const guardian = createGuardianSchema.safeParse({
      fullName: "আব্দুল করিম",
      phone: "০১৮১২৩৪৫৬৭৮",
      initialPassword: "GuardPass1",
      studentId: SAMPLE_UUID,
      relationship: "পিতা",
    });
    expect(guardian.success).toBe(true);
    if (guardian.success) {
      expect(guardian.data.phone).toBe("+8801812345678");
    }
  });
});

describe("formatLoginShareMessage", () => {
  it("formats a clean Bangla WhatsApp/SMS share message with local phone", () => {
    const text = formatLoginShareMessage({
      centerName: "প্রতিভা কোচিং",
      role: "guardian",
      fullName: "আব্দুল করিম",
      phone: "+8801712345678",
      initialPassword: "Pass1234",
      loginUrl: "https://coachingos.app/login",
    });

    expect(text).toContain("প্রতিভা কোচিং");
    expect(text).toContain("অভিভাবক");
    expect(text).toContain("01712-345678");
    expect(text).toContain("Pass1234");
    expect(text).toContain("https://coachingos.app/login");
  });
});
