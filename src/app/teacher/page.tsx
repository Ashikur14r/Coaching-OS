import { BookOpen, ClipboardCheck, Award } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState } from "@/components/design-system/empty-state";
import { StatusBadge } from "@/components/design-system/status-badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireRole } from "@/lib/auth/guards";

export default async function TeacherDashboardPage() {
  const { user, membership } = await requireRole(["teacher"]);

  return (
    <AppShell
      role="teacher"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
    >
      <div className="space-y-6">
        <Card className="border-primary/20 bg-gradient-to-br from-card to-accent/25">
          <CardHeader>
            <StatusBadge status="active" labelOverride="শিক্ষক প্যানেল সক্রিয়" />
            <CardTitle className="pt-1 text-2xl font-extrabold">
              স্বাগতম, {user.fullName}
            </CardTitle>
            <CardDescription className="text-base text-foreground/80">
              {membership.centerName} — আপনার নির্ধারিত ব্যাচের হাজিরা ও পরীক্ষার
              নম্বর এখান থেকে দিন।
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <EmptyState
            icon={BookOpen}
            title="এখনো কোনো ব্যাচ নির্ধারিত হয়নি"
            description="পরিচালক আপনাকে ব্যাচে যুক্ত করলে এখানে আপনার ব্যাচ ও আজকের ক্লাসের তালিকা দেখা যাবে।"
          />
          <EmptyState
            icon={ClipboardCheck}
            title="আজকের হাজিরা বাকি নেই"
            description="আপনার নির্ধারিত ব্যাচের ক্লাস শুরু হলে এক ট্যাপে হাজিরা নিতে পারবেন।"
          />
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-primary">
              <Award className="h-5 w-5" aria-hidden="true" />
              <CardTitle className="text-base">পরীক্ষা ও মন্তব্য</CardTitle>
            </div>
            <CardDescription>
              ধাপ ৫-এ পরীক্ষার নম্বর ও শিক্ষার্থীর অগ্রগতির মন্তব্য যুক্ত করার
              সুবিধা চালু হবে।
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </AppShell>
  );
}
