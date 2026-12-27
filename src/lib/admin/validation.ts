import { z } from "zod";
import { normalizeBangladeshPhone } from "@/lib/phone";
import { toEnglishDigits } from "@/lib/bangla";

const TIME_HH_MM_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

const optionalEmailSchema = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val && val.length > 0 ? val.toLowerCase() : undefined))
  .refine(
    (val) => !val || z.string().email().safeParse(val).success,
    "সঠিক ইমেইল ঠিকানা দিন",
  );

const requiredBdPhoneSchema = z
  .string()
  .trim()
  .min(1, "মোবাইল নম্বর দিন")
  .transform((val) => normalizeBangladeshPhone(val))
  .refine(
    (val): val is string => val !== null,
    "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: ০১৭XXXXXXXX)",
  );

const optionalBdPhoneSchema = z
  .string()
  .trim()
  .optional()
  .transform((val) => {
    if (!val || val.length === 0) return undefined;
    return normalizeBangladeshPhone(val) ?? "__INVALID__";
  })
  .refine(
    (val) => val !== "__INVALID__",
    "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন",
  );

const optionalMonthlyFeeSchema = z
  .string()
  .trim()
  .optional()
  .transform((val) => {
    if (!val || val.length === 0) return null;
    const cleaned = toEnglishDigits(val).replace(/,/g, "");
    if (!/^\d+$/.test(cleaned)) return Number.NaN;
    return Number.parseInt(cleaned, 10);
  })
  .refine(
    (val) =>
      val === null || (Number.isInteger(val) && val >= 0 && val <= 500000),
    "মাসিক বেতন ০ থেকে ৫,০০,০০০ টাকার মধ্যে হতে হবে",
  );

export const updateCenterProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "কোচিং সেন্টারের নাম কমপক্ষে ২ অক্ষরের হতে হবে")
    .max(120, "নাম খুব বড় হয়েছে"),
  address: z
    .string()
    .trim()
    .max(250, "ঠিকানা খুব বড় হয়েছে")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  phone: optionalBdPhoneSchema.transform((v) => v ?? null),
});

export const createClassSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "শ্রেণির নাম দিন (যেমন: নবম শ্রেণি)")
    .max(80, "শ্রেণির নাম খুব বড় হয়েছে"),
  displayOrder: z
    .string()
    .optional()
    .transform((v) => {
      if (!v || v.trim() === "") return 0;
      const n = Number.parseInt(toEnglishDigits(v.trim()), 10);
      return Number.isNaN(n) ? 0 : Math.max(0, Math.min(999, n));
    }),
});

export const createBatchSchema = z
  .object({
    classId: z.string().uuid("সঠিক শ্রেণি নির্বাচন করুন"),
    name: z
      .string()
      .trim()
      .min(1, "ব্যাচের নাম দিন (যেমন: সকাল ব্যাচ)")
      .max(80, "ব্যাচের নাম খুব বড় হয়েছে"),
    defaultStartTime: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    defaultEndTime: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    scheduleNote: z
      .string()
      .trim()
      .max(160, "সময়সূচি নোট খুব বড় হয়েছে")
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
  })
  .superRefine((data, ctx) => {
    if (data.defaultStartTime && !TIME_HH_MM_REGEX.test(data.defaultStartTime)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["defaultStartTime"],
        message: "সঠিক শুরুর সময় দিন (HH:MM)",
      });
    }
    if (data.defaultEndTime && !TIME_HH_MM_REGEX.test(data.defaultEndTime)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["defaultEndTime"],
        message: "সঠিক শেষের সময় দিন (HH:MM)",
      });
    }
    if (
      data.defaultStartTime &&
      data.defaultEndTime &&
      data.defaultEndTime <= data.defaultStartTime
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["defaultEndTime"],
        message: "ক্লাস শেষের সময় শুরুর সময়ের পরে হতে হবে",
      });
    }
  });

export const createTeacherSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "শিক্ষকের নাম কমপক্ষে ২ অক্ষরের হতে হবে")
    .max(100, "নাম খুব বড় হয়েছে"),
  phone: requiredBdPhoneSchema,
  email: optionalEmailSchema,
  initialPassword: z
    .string()
    .min(8, "প্রাথমিক পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে")
    .max(64, "পাসওয়ার্ড খুব বড় হয়েছে"),
});

export const assignTeacherBatchSchema = z.object({
  teacherProfileId: z.string().uuid("সঠিক শিক্ষক নির্বাচন করুন"),
  batchId: z.string().uuid("সঠিক ব্যাচ নির্বাচন করুন"),
});

export const createStudentSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "শিক্ষার্থীর পূর্ণ নাম দিন")
    .max(120, "নাম খুব বড় হয়েছে"),
  rollNumber: z
    .string()
    .trim()
    .min(1, "রোল নম্বর দিন")
    .max(30, "রোল নম্বর খুব বড় হয়েছে")
    .transform((v) => toEnglishDigits(v)),
  classId: z.string().uuid("সঠিক শ্রেণি নির্বাচন করুন"),
  batchId: z.string().uuid("সঠিক ব্যাচ নির্বাচন করুন"),
  admissionDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "সঠিক ভর্তির তারিখ দিন"),
  monthlyFee: optionalMonthlyFeeSchema,
  status: z.enum(["active", "inactive"]).default("active"),
  gender: z
    .string()
    .trim()
    .max(30)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  schoolName: z
    .string()
    .trim()
    .max(150)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  studentPhone: optionalBdPhoneSchema.transform((v) => v ?? null),
  address: z
    .string()
    .trim()
    .max(250)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  notes: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const createGuardianSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "অভিভাবকের নাম কমপক্ষে ২ অক্ষরের হতে হবে")
    .max(100, "নাম খুব বড় হয়েছে"),
  phone: requiredBdPhoneSchema,
  email: optionalEmailSchema,
  initialPassword: z
    .string()
    .min(8, "প্রাথমিক পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে")
    .max(64, "পাসওয়ার্ড খুব বড় হয়েছে"),
  studentId: z.string().uuid("সঠিক শিক্ষার্থী নির্বাচন করুন"),
  relationship: z
    .string()
    .trim()
    .min(1, "সম্পর্ক লিখুন (যেমন: পিতা, মাতা)")
    .max(50)
    .default("অভিভাবক"),
});

export const updateStudentSchema = z.object({
  studentId: z.string().uuid("সঠিক শিক্ষার্থী পাওয়া যায়নি"),
  fullName: z
    .string()
    .trim()
    .min(2, "শিক্ষার্থীর পূর্ণ নাম দিন")
    .max(120, "নাম খুব বড় হয়েছে"),
  rollNumber: z
    .string()
    .trim()
    .min(1, "রোল নম্বর দিন")
    .max(30, "রোল নম্বর খুব বড় হয়েছে")
    .transform((v) => toEnglishDigits(v)),
  batchId: z.string().uuid("সঠিক ব্যাচ নির্বাচন করুন"),
  monthlyFee: optionalMonthlyFeeSchema,
  schoolName: z
    .string()
    .trim()
    .max(150)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const linkExistingGuardianSchema = z.object({
  guardianId: z.string().uuid("সঠিক অভিভাবক নির্বাচন করুন"),
  studentId: z.string().uuid("সঠিক শিক্ষার্থী নির্বাচন করুন"),
  relationship: z
    .string()
    .trim()
    .min(1, "সম্পর্ক লিখুন")
    .max(50)
    .default("অভিভাবক"),
});
