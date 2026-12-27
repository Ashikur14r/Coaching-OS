import { BookOpen, ClipboardCheck, Award } from "lucide-react";
import { ActionCard } from "@/components/design-system/action-card";
import { EmptyState } from "@/components/design-system/empty-state";
import { AppShell } from "@/components/layout/app-shell";
import { requireRole } from "@/lib/auth/guards";
import { formatBanglaDate, toBanglaDigits } from "@/lib/bangla";
import {
  getAccessibleBatchesForAttendance,
  getTodaySubmittedBatchIds,
} from "@/services/attendance";

export default async function TeacherDashboardPage() {
  const { user, membership } = await requireRole(["teacher"]);
  const batches = await getAccessibleBatchesForAttendance(
    membership.centerId,
    user.profileId,
    "teacher",
  );
  const submittedBatchIds = await getTodaySubmittedBatchIds(
    membership.centerId,
    batches.map((b) => b.id),
  );

  return (
    <AppShell
      role="teacher"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
    >
      <div className="space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wide text-primary">
              {formatBanglaDate(new Date())} • {membership.centerName}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              স্বাগতম, {user.fullName}
            </h1>
            <p className="text-sm text-muted-foreground">
              নিচের ব্যাচে ট্যাপ করে এক মিনিটে আজকের হাজিরা নিন।
            </p>
          </div>
        </header>

        <section aria-label="আপনার ব্যাচ" className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            আপনার নির্ধারিত ব্যাচ ({toBanglaDigits(batches.length)}টি)
          </h2>

          {batches.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="এখনো কোনো ব্যাচ নির্ধারিত হয়নি"
              description="পরিচালক আপনাকে ব্যাচে যুক্ত করলে এখানে আপনার ব্যাচ ও আজকের হাজিরার শর্টকাট দেখা যাবে।"
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {batches.map((batch) => {
                const isDoneToday = submittedBatchIds.has(batch.id);
                return (
                  <ActionCard
                    key={batch.id}
                    href={`/teacher/attendance?batch=${batch.id}`}
                    title={`${batch.className} — ${batch.name}`}
                    description={
                      batch.defaultStartTime && batch.defaultEndTime
                        ? `সময়: ${batch.defaultStartTime.slice(0, 5)} – ${batch.defaultEndTime.slice(0, 5)} • ${isDoneToday ? "আজকের হাজিরা দেখুন" : "হাজিরা নিন"}`
                        : isDoneToday
                          ? "আজকের হাজিরা জমা হয়েছে"
                          : "আজকের হাজিরা নিতে ট্যাপ করুন"
                    }
                    icon={ClipboardCheck}
                    badgeText={isDoneToday ? "সম্পন্ন ✓" : "বাকি"}
                    accent={isDoneToday ? "present" : "pending"}
                  />
                );
              })}
            </div>
          )}
        </section>

        <ActionCard
          href="/teacher/exams"
          title="পরীক্ষা, নম্বর ও শিক্ষার্থীর মন্তব্য"
          description="পরীক্ষা তৈরি করুন, বিষয়ভিত্তিক নম্বর দিন এবং অভিভাবকদের জন্য মন্তব্য লিখুন"
          icon={Award}
          accent="primary"
        />
      </div>
    </AppShell>
  );
}
