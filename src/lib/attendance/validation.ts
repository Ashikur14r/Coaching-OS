import { z } from "zod";

export const attendanceStatusSchema = z.enum(["present", "absent"]);

export const attendanceEntrySchema = z.object({
  studentId: z.string().uuid("সঠিক শিক্ষার্থী পাওয়া যায়নি"),
  status: attendanceStatusSchema,
});

export const submitAttendanceSchema = z.object({
  batchId: z.string().uuid("সঠিক ব্যাচ নির্বাচন করুন"),
  sessionDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "সঠিক তারিখ নির্বাচন করুন"),
  sessionNumber: z.coerce
    .number()
    .int()
    .min(1, "সেশন নম্বর কমপক্ষে ১ হতে হবে")
    .max(5, "একদিনে সর্বোচ্চ ৫টি ক্লাস সেশন দেওয়া যাবে")
    .default(1),
  entries: z
    .array(attendanceEntrySchema)
    .min(1, "কমপক্ষে একজন শিক্ষার্থীর হাজিরা থাকতে হবে"),
});

export const correctAttendanceSchema = z.object({
  sessionId: z.string().uuid("সঠিক হাজিরা সেশন পাওয়া যায়নি"),
  reason: z
    .string()
    .trim()
    .max(250, "সংশোধনের কারণ খুব বড় হয়েছে")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  entries: z
    .array(attendanceEntrySchema)
    .min(1, "কমপক্ষে একজন শিক্ষার্থীর তথ্য থাকতে হবে"),
});
