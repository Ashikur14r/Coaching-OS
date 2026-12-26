import { BookOpen, ClipboardCheck } from "lucide-react";
import { ActionCard } from "@/components/design-system/action-card";
import { EmptyState } from "@/components/design-system/empty-state";
import { AppShell } from "@/components/layout/app-shell";
import { requireRole } from "@/lib/auth/guards";
import { getAccessibleBatchesForAttendance } from "@/services/attendance";

export default async function TeacherBatchesPage() {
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
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">আমার ব্যাচ</h1>
          <p className="text-sm text-muted-foreground">
            যেকোনো ব্যাচে ট্যাপ করে সরাসরি আজকের হাজিরা নিন।
          </p>
        </div>

        {batches.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="এখনো কোনো ব্যাচ নির্ধারিত হয়নি"
            description="কোচিং সেন্টারের পরিচালক আপনাকে ব্যাচে যুক্ত করলে এখানে তালিকা দেখা যাবে।"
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
                    ? `সময়: ${batch.defaultStartTime.slice(0, 5)} – ${batch.defaultEndTime.slice(0, 5)}${
                        batch.scheduleNote ? ` • ${batch.scheduleNote}` : ""
                      }`
                    : (batch.scheduleNote ?? "আজকের হাজিরা নিতে ট্যাপ করুন")
                }
                icon={ClipboardCheck}
                accent="present"
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
