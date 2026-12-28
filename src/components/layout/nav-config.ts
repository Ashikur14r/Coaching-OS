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
  Banknote,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/types/roles";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  mobileVisible?: boolean;
}

/**
 * Role-specific navigation items:
 * - Desktop sidebar shows all items cleanly.
 * - Mobile bottom nav shows primary tabs (`mobileVisible !== false`) plus an
 *   automatic "আরও" menu for secondary items (`mobileVisible: false`) so touch
 *   targets stay large while every section stays 1–2 taps away.
 */
export const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  admin: [
    { href: "/admin", label: "মূল পাতা", icon: Home },
    { href: "/admin/attendance", label: "হাজিরা", icon: ClipboardCheck },
    { href: "/admin/students", label: "শিক্ষার্থী", icon: Users },
    { href: "/admin/exams", label: "পরীক্ষার ফল", icon: Award },
    { href: "/admin/fees", label: "মাসিক বেতন", icon: Banknote, mobileVisible: false },
    { href: "/admin/teachers", label: "শিক্ষক", icon: UserCheck, mobileVisible: false },
    { href: "/admin/guardians", label: "অভিভাবক", icon: HeartHandshake, mobileVisible: false },
    { href: "/admin/settings", label: "ব্যবস্থাপনা", icon: Settings, mobileVisible: false },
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
