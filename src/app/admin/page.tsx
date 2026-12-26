import { ClipboardCheck, Users, BookOpen, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StatCard } from "@/components/design-system/stat-card";
import { StatusBadge } from "@/components/design-system/status-badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireRole } from "@/lib/auth/guards";

export default async function AdminDashboardPage() {
  const { user, membership } = await requireRole(["admin"]);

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
              <StatusBadge status="active" labelOverride="পরিচালক প্যানেল সক্রিয়" />
            </div>
            <CardTitle className="pt-1 text-2xl font-extrabold">
              স্বাগতম, {user.fullName}
            </CardTitle>
            <CardDescription className="text-base text-foreground/80">
              {membership.centerName} — এখান থেকে শ্রেণি, ব্যাচ, শিক্ষক,
              শিক্ষার্থী ও হাজিরা পরিচালনা করুন।
            </CardDescription>
          </CardHeader>
        </Card>

        <section
          aria-label="সেন্টার সারাংশ"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <StatCard
            label="মোট শিক্ষার্থী"
            value="০"
            helperText="ধাপ ৩-এ শিক্ষার্থী যুক্ত হবে"
            icon={Users}
            tone="primary"
          />
          <StatCard
            label="মোট শিক্ষক"
            value="০"
            helperText="ধাপ ৩-এ শিক্ষক যুক্ত হবে"
            icon={BookOpen}
            tone="neutral"
          />
          <StatCard
            label="আজকের হাজিরা"
            value="০%"
            helperText="ধাপ ৪-এ হাজিরা চালু হবে"
            icon={ClipboardCheck}
            tone="present"
          />
          <StatCard
            label="অ্যাক্সেস নিরাপত্তা"
            value="সক্রিয়"
            helperText="সার্ভার সেশন ও RLS চালু"
            icon={ShieldCheck}
            tone="pending"
          />
        </section>
      </div>
    </AppShell>
  );
}
