import { ClipboardCheck, Users } from "lucide-react";
import { AttendanceSheet } from "@/components/attendance/attendance-sheet";
import { SessionSelector } from "@/components/attendance/session-selector";
import { EmptyState } from "@/components/design-system/empty-state";
import { AppShell } from "@/components/layout/app-shell";
import { requireRole } from "@/lib/auth/guards";
import { getDhakaTodayIso } from "@/lib/attendance/rules";
import {
  getAccessibleBatchesForAttendance,
  getAttendanceSessionSheet,
} from "@/services/attendance";

interface TeacherAttendancePageProps {
  searchParams: Promise<{ batch?: string; date?: string; session?: string }>;
}

export default async function TeacherAttendancePage({
  searchParams,
}: TeacherAttendancePageProps) {
  const { user, membership } = await requireRole(["teacher"]);
  const params = await searchParams;

  const batches = await getAccessibleBatchesForAttendance(
    membership.centerId,
    user.profileId,
    "teacher",
  );

  const selectedBatchId =
    params.batch && batches.some((b) => b.id === params.batch)
      ? params.batch
      : (batches[0]?.id ?? "");
  const selectedDate =
    params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : getDhakaTodayIso();
  const parsedSession = Number.parseInt(params.session ?? "1", 10);
  const selectedSessionNumber =
    Number.isNaN(parsedSession) || parsedSession < 1 ? 1 : parsedSession;

  const sheet = selectedBatchId
    ? await getAttendanceSessionSheet(
        membership.centerId,
        user.profileId,
        "teacher",
        selectedBatchId,
        selectedDate,
        selectedSessionNumber,
      )
    : null;

  return (
    <AppShell
      role="teacher"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">
            দৈনিক হাজিরা নিন
          </h1>
          <p className="text-sm text-muted-foreground">
            ক্লাস শেষ হওয়ার আগে পর্যন্ত আপনি জমাকৃত হাজিরা সংশোধন করতে পারবেন।
          </p>
        </div>

        {batches.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="আপনার জন্য কোনো ব্যাচ নির্ধারিত নেই"
            description="কোচিং সেন্টারের পরিচালক আপনাকে ব্যাচে যুক্ত করলে এখানে হাজিরা নিতে পারবেন।"
          />
        ) : (
          <>
            <SessionSelector
              actionPath="/teacher/attendance"
              batches={batches}
              selectedBatchId={selectedBatchId}
              selectedDate={selectedDate}
              selectedSessionNumber={selectedSessionNumber}
            />

            {sheet && sheet.students.length === 0 ? (
              <EmptyState
                icon={Users}
                title="এই ব্যাচে কোনো সক্রিয় শিক্ষার্থী নেই"
                description="পরিচালক এই ব্যাচে শিক্ষার্থী যুক্ত করলে এখানে তালিকা দেখা যাবে।"
              />
            ) : sheet ? (
              <AttendanceSheet
                key={`${sheet.batch.id}-${sheet.sessionDate}-${sheet.sessionNumber}-${sheet.existingSession?.id ?? "new"}`}
                batchId={sheet.batch.id}
                batchLabel={`${sheet.batch.className} — ${sheet.batch.name}`}
                sessionDate={sheet.sessionDate}
                sessionNumber={sheet.sessionNumber}
                students={sheet.students}
                isPastDateForTeacher={sheet.sessionDate < getDhakaTodayIso()}
                existingSession={
                  sheet.existingSession
                    ? {
                        id: sheet.existingSession.id,
                        submittedByName: sheet.existingSession.submittedByName,
                        submittedAtIso:
                          sheet.existingSession.submittedAt.toISOString(),
                        updatedByName: sheet.existingSession.updatedByName,
                        editDeadlineIso:
                          sheet.existingSession.editDeadlineAt.toISOString(),
                        canEdit: sheet.existingSession.canEdit,
                      }
                    : null
                }
              />
            ) : null}
          </>
        )}
      </div>
    </AppShell>
  );
}
