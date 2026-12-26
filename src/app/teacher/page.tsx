import { BookOpen, ClipboardCheck, Award } from "lucide-react";
import { ActionCard } from "@/components/design-system/action-card";
import { EmptyState } from "@/components/design-system/empty-state";
import { StatusBadge } from "@/components/design-system/status-badge";
import { AppShell } from "@/components/layout/app-shell";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireRole } from "@/lib/auth/guards";
import { getAccessibleBatchesForAttendance } from "@/services/attendance";

export default async function TeacherDashboardPage() {
  const { user, membership } = await requireRole(["teacher"]);
  const batches = await getAccessibleBatchesForAttendance(
    membership.centerId,
    user.profileId,
    "teacher",
  );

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
              {membership.centerName} — নিচের ব্যাচে ট্যাপ করে এক মিনিটে আজকের
              হাজিরা নিন।
            </CardDescription>
          </CardHeader>
        </Card>

        <section aria-label="আপনার ব্যাচ" className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            আপনার নির্ধারিত ব্যাচ ({batches.length})
          </h2>

          {batches.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="এখনো কোনো ব্যাচ নির্ধারিত হয়নি"
              description="পরিচালক আপনাকে ব্যাচে যুক্ত করলে এখানে আপনার ব্যাচ ও আজকের হাজিরার শর্টকাট দেখা যাবে।"
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {batches.map((batch) => (
                <ActionCard
                  key={batch.id}
                  href={`/teacher/attendance?batch=${batch.id}`}
                  title={`${batch.className} — ${batch.name}`}
                  description={
                    batch.defaultStartTime && batch.defaultEndTime
                      ? `সময়: ${batch.defaultStartTime.slice(0, 5)} – ${batch.defaultEndTime.slice(0, 5)} • হাজিরা নিন`
                      : "আজকের হাজিরা নিতে ট্যাপ করুন"
                  }
                  icon={ClipboardCheck}
                  accent="present"
                />
              ))}
            </div>
          )}
        </section>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-primary">
              <Award className="h-5 w-5" aria-hidden="true" />
              <CardTitle className="text-base">পরীক্ষার নম্বর ও মন্তব্য</CardTitle>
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
