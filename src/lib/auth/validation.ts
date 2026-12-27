import { z } from "zod";
import { normalizeInviteCode } from "@/lib/auth/invite";
import { normalizeBangladeshPhone } from "@/lib/phone";

export const loginMethodSchema = z.enum(["phone", "email"]);
export type LoginMethod = z.infer<typeof loginMethodSchema>;

export const loginInputSchema = z
  .object({
    method: loginMethodSchema.default("phone"),
    identifier: z.string().trim().min(1, "মোবাইল নম্বর বা ইমেইল দিন"),
    password: z.string().min(1, "পাসওয়ার্ড দিন"),
  })
  .superRefine((data, ctx) => {
    if (data.method === "phone") {
      const normalized = normalizeBangladeshPhone(data.identifier);
      if (!normalized) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["identifier"],
          message: "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: ০১৭XXXXXXXX)",
        });
      }
    } else {
      const emailCheck = z.string().email().safeParse(data.identifier.toLowerCase());
      if (!emailCheck.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["identifier"],
          message: "সঠিক ইমেইল ঠিকানা দিন",
        });
      }
    }
  });

export const ownerSignupSchema = z
  .object({
    inviteCode: z
      .string()
      .trim()
      .min(4, "কোচিং সেন্টার খুলতে বৈধ আমন্ত্রণ কোড দিন")
      .max(32, "আমন্ত্রণ কোডটি সঠিক নয়")
      .transform((val) => normalizeInviteCode(val)),
    fullName: z
      .string()
      .trim()
      .min(2, "আপনার পূর্ণ নাম কমপক্ষে ২ অক্ষরের হতে হবে")
      .max(100, "নাম খুব বড় হয়েছে"),
    centerName: z
      .string()
      .trim()
      .min(2, "কোচিং সেন্টারের নাম কমপক্ষে ২ অক্ষরের হতে হবে")
      .max(120, "কোচিং সেন্টারের নাম খুব বড় হয়েছে"),
    phone: z.string().trim().min(1, "মোবাইল নম্বর দিন"),
    email: z
      .string()
      .trim()
      .optional()
      .transform((val) => (val && val.length > 0 ? val.toLowerCase() : undefined)),
    password: z
      .string()
      .min(8, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে")
      .max(128, "পাসওয়ার্ড খুব বড় হয়েছে"),
  })
  .superRefine((data, ctx) => {
    if (!normalizeBangladeshPhone(data.phone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message: "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: ০১৭XXXXXXXX)",
      });
    }
    if (data.email) {
      const emailCheck = z.string().email().safeParse(data.email);
      if (!emailCheck.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["email"],
          message: "সঠিক ইমেইল ঠিকানা দিন",
        });
      }
    }
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "বর্তমান পাসওয়ার্ড দিন"),
    newPassword: z
      .string()
      .min(8, "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে")
      .max(128, "পাসওয়ার্ড খুব বড় হয়েছে"),
    confirmPassword: z.string().min(1, "নতুন পাসওয়ার্ড আবার লিখুন"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "নতুন পাসওয়ার্ড দুটি মিলছে না",
  });
