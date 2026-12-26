import {
  Home,
  ClipboardCheck,
  Users,
  Award,
  FileBarChart2,
  Settings,
  BookOpen,
  UserCheck,
  HeartHandshake,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/types/roles";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/**
 * Role-specific navigation items scoped to each role's route prefix.
 * Kept intentionally short (max 5 items) so mobile bottom navigation stays
 * large, readable, and easy to tap on budget smartphones.
 */
export const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  admin: [
    { href: "/admin", label: "মূল পাতা", icon: Home },
    { href: "/admin/students", label: "শিক্ষার্থী", icon: Users },
    { href: "/admin/teachers", label: "শিক্ষক", icon: UserCheck },
    { href: "/admin/guardians", label: "অভিভাবক", icon: HeartHandshake },
    { href: "/admin/settings", label: "ব্যবস্থাপনা", icon: Settings },
  ],
  teacher: [
    { href: "/teacher", label: "মূল পাতা", icon: Home },
    { href: "/teacher/batches", label: "আমার ব্যাচ", icon: BookOpen },
    { href: "/teacher/attendance", label: "হাজিরা", icon: ClipboardCheck },
    { href: "/teacher/exams", label: "পরীক্ষার ফল", icon: Award },
  ],
  guardian: [
    { href: "/guardian", label: "মূল পাতা", icon: Home },
    { href: "/guardian/attendance", label: "হাজিরা", icon: ClipboardCheck },
    { href: "/guardian/exams", label: "পরীক্ষার ফল", icon: Award },
    { href: "/guardian/reports", label: "প্রতিবেদন", icon: FileBarChart2 },
  ],
};
