import { describe, expect, it } from "vitest";
import {
  formatLocalBangladeshPhone,
  normalizeBangladeshPhone,
} from "@/lib/phone";

describe("normalizeBangladeshPhone", () => {
  it("normalizes standard local 01... format", () => {
    expect(normalizeBangladeshPhone("01712345678")).toBe("+8801712345678");
  });

  it("normalizes 8801... and +8801... formats", () => {
    expect(normalizeBangladeshPhone("8801812345678")).toBe("+8801812345678");
    expect(normalizeBangladeshPhone("+8801912345678")).toBe("+8801912345678");
  });

  it("converts Bangla digits and strips spaces/hyphens", () => {
    expect(normalizeBangladeshPhone("০১৭১২-৩৪৫ ৬৭৮")).toBe("+8801712345678");
    expect(normalizeBangladeshPhone("+৮৮০১৮১২৩৪৫৬৭৮")).toBe("+8801812345678");
  });

  it("rejects invalid operator prefixes and wrong lengths", () => {
    expect(normalizeBangladeshPhone("01112345678")).toBeNull();
    expect(normalizeBangladeshPhone("01212345678")).toBeNull();
    expect(normalizeBangladeshPhone("0171234567")).toBeNull();
    expect(normalizeBangladeshPhone("017123456789")).toBeNull();
    expect(normalizeBangladeshPhone("not-a-phone")).toBeNull();
  });
});

describe("formatLocalBangladeshPhone", () => {
  it("formats normalized E.164 phone for local readability", () => {
    expect(formatLocalBangladeshPhone("+8801712345678")).toBe("01712-345678");
  });
});
