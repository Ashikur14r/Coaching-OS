import { describe, expect, it } from "vitest";
import {
  describeAttendanceInBangla,
  describeExamPerformanceInBangla,
  resolveMonthRange,
} from "@/lib/guardian/progress";
import {
  selectAuthorizedChild,
  type LinkedChild,
} from "@/services/guardian";

const CHILD_1: LinkedChild = {
  studentId: "child-1",
  fullName: "তানভীর",
  rollNumber: "1",
  className: "নবম শ্রেণি",
  batchName: "সকাল ব্যাচ",
  relationship: "পিতা",
  status: "active",
};

const CHILD_2: LinkedChild = {
  studentId: "child-2",
  fullName: "তাসনিম",
  rollNumber: "5",
  className: "সপ্তম শ্রেণি",
  batchName: "বিকাল ব্যাচ",
  relationship: "পিতা",
  status: "active",
};

describe("Guardian family isolation (selectAuthorizedChild)", () => {
  it("allows switching between the guardian's own linked children", () => {
    const selected = selectAuthorizedChild([CHILD_1, CHILD_2], "child-2");
    expect(selected?.studentId).toBe("child-2");
  });

  it("strictly ignores tampered foreign student IDs from another family", () => {
    const selected = selectAuthorizedChild(
      [CHILD_1, CHILD_2],
      "foreign-family-student-id",
    );
    expect(selected?.studentId).toBe("child-1");
  });

  it("returns null when a guardian has no linked children", () => {
    expect(selectAuthorizedChild([], "any-id")).toBeNull();
  });
});

describe("Plain-Bangla progress & month helpers", () => {
  it("resolves valid YYYY-MM ranges accurately including leap years", () => {
    const feb2024 = resolveMonthRange("2024-02");
    expect(feb2024.startDate).toBe("2024-02-01");
    expect(feb2024.endDate).toBe("2024-02-29");
    expect(feb2024.banglaLabel).toBe("ফেব্রুয়ারি ২০২৪");
  });

  it("generates clear Bangla attendance and exam explanations", () => {
    const highAtt = describeAttendanceInBangla(9, 10);
    expect(highAtt).toContain("১০টি ক্লাসের মধ্যে ৯টিতে");
    expect(highAtt).toContain("৯০%");

    const lowAtt = describeAttendanceInBangla(5, 10);
    expect(lowAtt).toContain("অনুপস্থিতি বেশি");

    const examText = describeExamPerformanceInBangla(85, 100);
    expect(examText).toContain("১০০ নম্বরের মধ্যে ৮৫");
    expect(examText).toContain("চমৎকার");
  });
});
