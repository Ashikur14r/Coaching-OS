import {
  Home,
  ClipboardCheck,
  Users,
  Award,
  FileBarChart2,
  Settings,
  BookOpen,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/types/roles";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/**
 * Role-specific navigation items.
 * Kept intentionally short (max 5 items) so mobile bottom navigation stays
 * large, readable, and easy to tap on budget smartphones.
 */
export const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  admin: [
    { href: "/", label: "মূল পাতা", icon: Home },
    { href: "/attendance", label: "হাজিরা", icon: ClipboardCheck },
    { href: "/students", label: "শিক্ষার্থী", icon: Users },
    { href: "/exams", label: "পরীক্ষার ফল", icon: Award },
    { href: "/settings", label: "ব্যবস্থাপনা", icon: Settings },
  ],
  teacher: [
    { href: "/", label: "মূল পাতা", icon: Home },
    { href: "/batches", label: "আমার ব্যাচ", icon: BookOpen },
    { href: "/attendance", label: "হাজিরা", icon: ClipboardCheck },
    { href: "/exams", label: "পরীক্ষার ফল", icon: Award },
  ],
  guardian: [
    { href: "/", label: "মূল পাতা", icon: Home },
    { href: "/attendance", label: "হাজিরা", icon: ClipboardCheck },
    { href: "/exams", label: "পরীক্ষার ফল", icon: Award },
    { href: "/reports", label: "প্রতিবেদন", icon: FileBarChart2 },
  ],
};
