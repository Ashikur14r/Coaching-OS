import { describe, expect, it } from "vitest";
import { toBanglaDigits, toEnglishDigits } from "@/lib/bangla";

describe("Bangla digit helpers", () => {
  it("converts English digits to Bangla digits", () => {
    expect(toBanglaDigits(2026)).toBe("২০২৬");
    expect(toBanglaDigits("Roll 017")).toBe("Roll ০১৭");
  });

  it("converts Bangla digits to English digits", () => {
    expect(toEnglishDigits("০১৭১২৩৪৫৬৭৮")).toBe("01712345678");
  });
});
