import {
  Users,
  UserCheck,
  BookOpen,
  HeartHandshake,
  Settings,
  Layers,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { ActionCard } from "@/components/design-system/action-card";
import { StatCard } from "@/components/design-system/stat-card";
import { StatusBadge } from "@/components/design-system/status-badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireRole } from "@/lib/auth/guards";
import { toBanglaDigits } from "@/lib/bangla";
import { getAdminDashboardStats } from "@/services/admin";

export default async function AdminDashboardPage() {
  const { user, membership } = await requireRole(["admin"]);
  const stats = await getAdminDashboardStats(membership.centerId);

  return (
    <AppShell
      role="admin"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
    >
      <div className="space-y-6">
        <Card className="border-primary/20 bg-gradient-to-br from-card to-accent/25">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge
                status="active"
                labelOverride="পরিচালক প্যানেল সক্রিয়"
              />
            </div>
            <CardTitle className="pt-1 text-2xl font-extrabold">
              স্বাগতম, {user.fullName}
            </CardTitle>
            <CardDescription className="text-base text-foreground/80">
              {membership.centerName} — এখান থেকে সহজেই শ্রেণি, ব্যাচ, শিক্ষক,
              শিক্ষার্থী ও অভিভাবক পরিচালনা করুন।
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Live KPI Cards */}
        <section
          aria-label="সেন্টার সারাংশ"
          className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        >
          <StatCard
            label="সক্রিয় শিক্ষার্থী"
            value={toBanglaDigits(stats.activeStudents)}
            icon={Users}
            tone="primary"
          />
          <StatCard
            label="সক্রিয় শিক্ষক"
            value={toBanglaDigits(stats.activeTeachers)}
            icon={UserCheck}
            tone="present"
          />
          <StatCard
            label="মোট ব্যাচ"
            value={toBanglaDigits(stats.activeBatches)}
            helperText={`${toBanglaDigits(stats.activeClasses)}টি শ্রেণি`}
            icon={BookOpen}
            tone="pending"
          />
          <StatCard
            label="যুক্ত অভিভাবক"
            value={toBanglaDigits(stats.totalGuardians)}
            icon={HeartHandshake}
            tone="neutral"
          />
        </section>

        {/* Visual-First Management Shortcuts */}
        <section aria-label="প্রধান ব্যবস্থাপনা" className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            কোচিং ব্যবস্থাপনা
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ActionCard
              href="/admin/settings"
              title="শ্রেণি, ব্যাচ ও সেন্টার তথ্য"
              description="শ্রেণি ও ব্যাচ তৈরি করুন, ক্লাসের সময় ঠিক করুন এবং ডাটা ব্যাকআপ নিন"
              icon={Layers}
              badgeText={`${toBanglaDigits(stats.activeBatches)}টি ব্যাচ`}
              accent="primary"
            />
            <ActionCard
              href="/admin/teachers"
              title="শিক্ষক ব্যবস্থাপনা"
              description="নতুন শিক্ষক যুক্ত করুন, লগইন তথ্য কপি করুন এবং ব্যাচ নির্ধারণ করুন"
              icon={UserCheck}
              badgeText={`${toBanglaDigits(stats.activeTeachers)} জন`}
              accent="present"
            />
            <ActionCard
              href="/admin/students"
              title="শিক্ষার্থী নিবন্ধন ও তালিকা"
              description="নতুন শিক্ষার্থী ভর্তি করুন, রোল ও ব্যাচ অনুযায়ী তালিকা দেখুন"
              icon={Users}
              badgeText={`${toBanglaDigits(stats.activeStudents)} জন`}
              accent="primary"
            />
            <ActionCard
              href="/admin/guardians"
              title="অভিভাবক ও সন্তান যুক্তকরণ"
              description="অভিভাবক অ্যাকাউন্ট তৈরি করুন এবং এক বা একাধিক সন্তানের সাথে যুক্ত করুন"
              icon={HeartHandshake}
              badgeText={`${toBanglaDigits(stats.totalGuardians)} জন`}
              accent="pending"
            />
          </div>

          <ActionCard
            href="/admin/settings#backup"
            title="সেন্টারের ডাটা ব্যাকআপ ডাউনলোড"
            description="যেকোনো সময় ১ ক্লিকে আপনার সেন্টারের সম্পূর্ণ তথ্যের ব্যাকআপ (JSON) সংরক্ষণ করুন"
            icon={Settings}
            accent="primary"
          />
        </section>
      </div>
    </AppShell>
  );
}
