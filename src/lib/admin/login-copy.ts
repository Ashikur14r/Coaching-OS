import { formatLocalBangladeshPhone } from "@/lib/phone";
import { ROLE_LABELS_BN, type UserRole } from "@/types/roles";

export interface LoginShareInfo {
  centerName: string;
  role: Extract<UserRole, "teacher" | "guardian">;
  fullName: string;
  phone: string;
  email?: string | null;
  initialPassword: string;
  loginUrl: string;
}

/**
 * Formats a clean, plain-Bangla message that an Admin can copy in 1 click
 * and send to a Teacher or Guardian via WhatsApp, Messenger, or SMS.
 */
export function formatLoginShareMessage(info: LoginShareInfo): string {
  const localPhone = formatLocalBangladeshPhone(info.phone);
  const lines = [
    `আসসালামু আলাইকুম ${info.fullName},`,
    `${info.centerName}-এর কোচিংওএস (${ROLE_LABELS_BN[info.role]}) অ্যাকাউন্ট তৈরি হয়েছে।`,
    "",
    `লগইন লিংক: ${info.loginUrl}`,
    `মোবাইল নম্বর: ${localPhone}`,
  ];

  if (info.email) {
    lines.push(`ইমেইল: ${info.email}`);
  }

  lines.push(
    `প্রাথমিক পাসওয়ার্ড: ${info.initialPassword}`,
    "",
    info.role === "guardian"
      ? "চাইলে লগইন করার পর যেকোনো সময় নিজের পছন্দের নতুন পাসওয়ার্ড পরিবর্তন করে নিতে পারবেন।"
      : "প্রথমবার লগইন করার পর নিজের পছন্দের নতুন পাসওয়ার্ড সেট করে নিন।",
  );

  return lines.join("\n");
}
