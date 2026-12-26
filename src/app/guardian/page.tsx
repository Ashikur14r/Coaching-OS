import { Users, FileBarChart2 } from "lucide-react";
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

export default async function GuardianDashboardPage() {
  const { user, membership } = await requireRole(["guardian"]);

  return (
    <AppShell
      role="guardian"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
    >
      <div className="space-y-6">
        <Card className="border-primary/20 bg-gradient-to-br from-card to-accent/25">
          <CardHeader>
            <StatusBadge status="active" labelOverride="অভিভাবক পোর্টাল সক্রিয়" />
            <CardTitle className="pt-1 text-2xl font-extrabold">
              স্বাগতম, {user.fullName}
            </CardTitle>
            <CardDescription className="text-base text-foreground/80">
              {membership.centerName} — আপনার সন্তানের হাজিরা, পরীক্ষার ফল ও
              শিক্ষকের মন্তব্য এখান থেকে দেখুন।
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <EmptyState
            icon={Users}
            title="এখনো কোনো শিক্ষার্থী যুক্ত হয়নি"
            description="কোচিং সেন্টারের পরিচালক আপনার অ্যাকাউন্টের সাথে সন্তানের নাম যুক্ত করলে এখানে অগ্রগতি দেখতে পারবেন।"
          />
          <EmptyState
            icon={FileBarChart2}
            title="মাসিক প্রতিবেদন এখনো তৈরি হয়নি"
            description="হাজিরা ও প্রকাশিত পরীক্ষার ফলের ভিত্তিতে সহজ বাংলায় মাসিক প্রতিবেদন এখানে দেখা যাবে।"
          />
        </div>
      </div>
    </AppShell>
  );
}
