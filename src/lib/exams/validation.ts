import { z } from "zod";
import { toEnglishDigits } from "@/lib/bangla";

export const createExaminationSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(
        2,
        "পরীক্ষার নাম কমপক্ষে ২ অক্ষরের হতে হবে (যেমন: সাপ্তাহিক পরীক্ষা ১)",
      )
      .max(120, "পরীক্ষার নাম খুব বড় হয়েছে"),
    subjectName: z
      .string()
      .trim()
      .min(1, "বিষয়ের নাম দিন (যেমন: গণিত, ইংরেজি)")
      .max(80, "বিষয়ের নাম খুব বড় হয়েছে"),
    maxMarks: z
      .string()
      .trim()
      .min(1, "পূর্ণমান দিন")
      .transform((v) => Number.parseInt(toEnglishDigits(v), 10))
      .refine(
        (n) => Number.isInteger(n) && n > 0 && n <= 1000,
        "পূর্ণমান ১ থেকে ১০০০-এর মধ্যে পূর্ণসংখ্যা হতে হবে",
      ),
    passMarks: z
      .string()
      .trim()
      .optional()
      .transform((v) => {
        if (!v || v.length === 0) return null;
        return Number.parseInt(toEnglishDigits(v), 10);
      })
      .refine(
        (n) => n === null || (Number.isInteger(n) && n >= 0),
        "পাশ নম্বর ০ বা তার বেশি পূর্ণসংখ্যা হতে হবে",
      ),
    examDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "সঠিক পরীক্ষার তারিখ দিন"),
    classId: z.string().uuid("সঠিক শ্রেণি নির্বাচন করুন"),
    batchId: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null))
      .refine(
        (v) => v === null || z.string().uuid().safeParse(v).success,
        "সঠিক ব্যাচ নির্বাচন করুন",
      ),
  })
  .superRefine((data, ctx) => {
    if (data.passMarks !== null && data.passMarks > data.maxMarks) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["passMarks"],
        message: "পাশ নম্বর পূর্ণমানের চেয়ে বেশি হতে পারবে না",
      });
    }
  });

export const addExamSubjectSchema = z
  .object({
    examinationId: z.string().uuid("সঠিক পরীক্ষা নির্বাচন করুন"),
    subjectName: z
      .string()
      .trim()
      .min(1, "বিষয়ের নাম দিন (যেমন: গণিত, ইংরেজি)")
      .max(80, "বিষয়ের নাম খুব বড় হয়েছে"),
    maxMarks: z
      .string()
      .trim()
      .min(1, "পূর্ণমান দিন")
      .transform((v) => Number.parseInt(toEnglishDigits(v), 10))
      .refine(
        (n) => Number.isInteger(n) && n > 0 && n <= 1000,
        "পূর্ণমান ১ থেকে ১০০০-এর মধ্যে পূর্ণসংখ্যা হতে হবে",
      ),
    passMarks: z
      .string()
      .trim()
      .optional()
      .transform((v) => {
        if (!v || v.length === 0) return null;
        return Number.parseInt(toEnglishDigits(v), 10);
      })
      .refine(
        (n) => n === null || (Number.isInteger(n) && n >= 0),
        "পাশ নম্বর ০ বা তার বেশি পূর্ণসংখ্যা হতে হবে",
      ),
  })
  .superRefine((data, ctx) => {
    if (data.passMarks !== null && data.passMarks > data.maxMarks) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["passMarks"],
        message: "পাশ নম্বর পূর্ণমানের চেয়ে বেশি হতে পারবে না",
      });
    }
  });

export const markEntryItemSchema = z.object({
  studentId: z.string().uuid("সঠিক শিক্ষার্থী পাওয়া যায়নি"),
  isAbsent: z.boolean(),
  rawMarks: z.string().trim(),
});

export const saveExamMarksSchema = z.object({
  examinationId: z.string().uuid("সঠিক পরীক্ষা পাওয়া যায়নি"),
  examSubjectId: z.string().uuid("সঠিক বিষয় পাওয়া যায়নি"),
  entries: z
    .array(markEntryItemSchema)
    .min(1, "কমপক্ষে একজন শিক্ষার্থীর তথ্য থাকতে হবে"),
});

export const createTeacherCommentSchema = z.object({
  studentId: z.string().uuid("সঠিক শিক্ষার্থী নির্বাচন করুন"),
  examinationId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null))
    .refine(
      (v) => v === null || z.string().uuid().safeParse(v).success,
      "সঠিক পরীক্ষা নির্বাচন করুন",
    ),
  comment: z
    .string()
    .trim()
    .min(3, "মন্তব্য কমপক্ষে ৩ অক্ষরের হতে হবে")
    .max(500, "মন্তব্য ৫০০ অক্ষরের বেশি হতে পারবে না"),
  isVisibleToGuardian: z.boolean().default(true),
});
