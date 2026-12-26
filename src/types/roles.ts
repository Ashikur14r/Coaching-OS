export type UserRole = "admin" | "teacher" | "guardian";

export const ROLE_LABELS_BN: Record<UserRole, string> = {
  admin: "পরিচালক",
  teacher: "শিক্ষক",
  guardian: "অভিভাবক",
};

export const ROLE_DESCRIPTIONS_BN: Record<UserRole, string> = {
  admin: "সম্পূর্ণ কোচিং সেন্টার পরিচালনা করুন",
  teacher: "ব্যাচের হাজিরা, নম্বর ও মন্তব্য দিন",
  guardian: "সন্তানের হাজিরা ও পরীক্ষার ফল দেখুন",
};
