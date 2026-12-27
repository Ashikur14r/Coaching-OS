import { z } from "zod";
import { toEnglishDigits } from "@/lib/bangla";

export const feeMonthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "সঠিক মাস নির্বাচন করুন");

export const recordFeePaymentSchema = z.object({
  studentId: z.string().uuid("সঠিক শিক্ষার্থী পাওয়া যায়নি"),
  feeMonth: feeMonthSchema,
  amount: z
    .string()
    .trim()
    .min(1, "টাকার পরিমাণ লিখুন")
    .transform((v) => Number.parseInt(toEnglishDigits(v), 10))
    .refine(
      (n) => Number.isInteger(n) && n >= 0 && n <= 500_000,
      "সঠিক টাকার পরিমাণ দিন (০ থেকে ৫,০০,০০০)",
    ),
  note: z
    .string()
    .trim()
    .max(100, "নোট খুব বড় হয়েছে")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const markFeeDueSchema = z.object({
  studentId: z.string().uuid("সঠিক শিক্ষার্থী পাওয়া যায়নি"),
  feeMonth: feeMonthSchema,
});
