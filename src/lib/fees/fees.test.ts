import { describe, expect, it } from "vitest";
import {
  feeMonthSchema,
  markFeeDueSchema,
  recordFeePaymentSchema,
} from "@/lib/fees/validation";

const SAMPLE_UUID = "550e8400-e29b-41d4-a716-446655440000";

describe("Monthly tuition fee validation", () => {
  it("accepts valid YYYY-MM month strings and rejects malformed months", () => {
    expect(feeMonthSchema.safeParse("2026-12").success).toBe(true);
    expect(feeMonthSchema.safeParse("2026-01").success).toBe(true);
    expect(feeMonthSchema.safeParse("2026-13").success).toBe(false);
    expect(feeMonthSchema.safeParse("2026-00").success).toBe(false);
    expect(feeMonthSchema.safeParse("12-2026").success).toBe(false);
  });

  it("converts Bangla digits in amount and trims optional note", () => {
    const parsed = recordFeePaymentSchema.safeParse({
      studentId: SAMPLE_UUID,
      feeMonth: "2026-12",
      amount: "১২০০",
      note: "  বিকাশ  ",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.amount).toBe(1200);
      expect(parsed.data.note).toBe("বিকাশ");
    }
  });

  it("allows 0 taka (free/scholarship student) and rejects negative or excessive amounts", () => {
    const freeStudent = recordFeePaymentSchema.safeParse({
      studentId: SAMPLE_UUID,
      feeMonth: "2026-12",
      amount: "০",
      note: "",
    });
    expect(freeStudent.success).toBe(true);
    if (freeStudent.success) {
      expect(freeStudent.data.amount).toBe(0);
      expect(freeStudent.data.note).toBeNull();
    }

    expect(
      recordFeePaymentSchema.safeParse({
        studentId: SAMPLE_UUID,
        feeMonth: "2026-12",
        amount: "-500",
      }).success,
    ).toBe(false);

    expect(
      recordFeePaymentSchema.safeParse({
        studentId: SAMPLE_UUID,
        feeMonth: "2026-12",
        amount: "9999999",
      }).success,
    ).toBe(false);
  });

  it("validates markFeeDueSchema properly", () => {
    expect(
      markFeeDueSchema.safeParse({
        studentId: SAMPLE_UUID,
        feeMonth: "2026-12",
      }).success,
    ).toBe(true);

    expect(
      markFeeDueSchema.safeParse({
        studentId: "not-a-uuid",
        feeMonth: "2026-12",
      }).success,
    ).toBe(false);
  });
});
