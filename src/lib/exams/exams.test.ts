import { describe, expect, it } from "vitest";
import {
  evaluateMarkOutcome,
  formatCleanMarks,
  parseAndValidateMark,
} from "@/lib/exams/scoring";
import {
  addExamSubjectSchema,
  createExaminationSchema,
  createTeacherCommentSchema,
} from "@/lib/exams/validation";

const SAMPLE_UUID = "33333333-3333-4333-8333-333333333333";

describe("Exam marks scoring and bounds validation", () => {
  it("parses Bangla and English marks within bounds and rejects out-of-bounds marks", () => {
    expect(parseAndValidateMark("৮৫.৫", false, 100)).toEqual({
      valid: true,
      value: "85.50",
    });

    expect(parseAndValidateMark("101", false, 100).valid).toBe(false);
    expect(parseAndValidateMark("-5", false, 100).valid).toBe(false);
    expect(parseAndValidateMark("abc", false, 100).valid).toBe(false);
  });

  it("handles absent students cleanly by setting value to null", () => {
    expect(parseAndValidateMark("50", true, 100)).toEqual({
      valid: true,
      value: null,
    });
  });

  it("evaluates pass, fail, absent, and pending outcomes accurately", () => {
    expect(evaluateMarkOutcome("40.00", false, 33)).toBe("passed");
    expect(evaluateMarkOutcome("32.50", false, 33)).toBe("failed");
    expect(evaluateMarkOutcome(null, true, 33)).toBe("absent");
    expect(evaluateMarkOutcome(null, false, 33)).toBe("pending");
    expect(formatCleanMarks("85.00")).toBe("85");
    expect(formatCleanMarks("85.50")).toBe("85.5");
  });
});

describe("Academic Zod schemas", () => {
  it("rejects passMarks greater than maxMarks and converts Bangla numbers", () => {
    const valid = addExamSubjectSchema.safeParse({
      examinationId: SAMPLE_UUID,
      subjectName: "গণিত",
      maxMarks: "১০০",
      passMarks: "৩৩",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.maxMarks).toBe(100);
      expect(valid.data.passMarks).toBe(33);
    }

    const invalid = addExamSubjectSchema.safeParse({
      examinationId: SAMPLE_UUID,
      subjectName: "গণিত",
      maxMarks: "50",
      passMarks: "60",
    });
    expect(invalid.success).toBe(false);
  });

  it("validates examination creation with bundled subject and teacher comments", () => {
    expect(
      createExaminationSchema.safeParse({
        title: "মাসিক পরীক্ষা - জানুয়ারি",
        subjectName: "গণিত",
        maxMarks: "১০০",
        passMarks: "৩৩",
        examDate: "2026-12-27",
        classId: SAMPLE_UUID,
        batchId: "",
      }).success,
    ).toBe(true);

    expect(
      createTeacherCommentSchema.safeParse({
        studentId: SAMPLE_UUID,
        examinationId: "",
        comment: "গণিতে ভালো উন্নতি হয়েছে।",
        isVisibleToGuardian: true,
      }).success,
    ).toBe(true);

    expect(
      createTeacherCommentSchema.safeParse({
        studentId: SAMPLE_UUID,
        comment: "হ",
        isVisibleToGuardian: true,
      }).success,
    ).toBe(false);
  });
});
