import { ClipboardCheck, History, Users } from "lucide-react";
import { AttendanceSheet } from "@/components/attendance/attendance-sheet";
import { SessionSelector } from "@/components/attendance/session-selector";
import { EmptyState } from "@/components/design-system/empty-state";
import { StatusBadge } from "@/components/design-system/status-badge";
import { AppShell } from "@/components/layout/app-shell";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireRole } from "@/lib/auth/guards";
import { getDhakaTodayIso } from "@/lib/attendance/rules";
import { formatBanglaIsoDate, toBanglaDigits } from "@/lib/bangla";
import {
  getAccessibleBatchesForAttendance,
  getAttendanceSessionSheet,
  listRecentAttendanceHistory,
} from "@/services/attendance";

interface AdminAttendancePageProps {
  searchParams: Promise<{ batch?: string; date?: string; session?: string }>;
}

export default async function AdminAttendancePage({
  searchParams,
}: AdminAttendancePageProps) {
  const { user, membership } = await requireRole(["admin"]);
  const params = await searchParams;

  const [batches, history] = await Promise.all([
    getAccessibleBatchesForAttendance(
      membership.centerId,
      user.profileId,
      "admin",
    ),
    listRecentAttendanceHistory(membership.centerId, 20),
  ]);

  const selectedBatchId = params.batch ?? batches[0]?.id ?? "";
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
        "admin",
        selectedBatchId,
        selectedDate,
        selectedSessionNumber,
      )
    : null;

  return (
    <AppShell
      role="admin"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">
            হাজিরা ব্যবস্থাপনা ও সংশোধন
          </h1>
          <p className="text-sm text-muted-foreground">
            পরিচালক হিসেবে আপনি যেকোনো ব্যাচের হাজিরা নিতে, দেখতে ও সংশোধন করতে
            পারবেন।
          </p>
        </div>

        {batches.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="এখনো কোনো ব্যাচ তৈরি হয়নি"
            description="হাজিরা নেওয়ার আগে ব্যবস্থাপনা পাতা থেকে শ্রেণি ও ব্যাচ তৈরি করুন।"
          />
        ) : (
          <>
            <SessionSelector
              actionPath="/admin/attendance"
              batches={batches}
              selectedBatchId={selectedBatchId}
              selectedDate={selectedDate}
              selectedSessionNumber={selectedSessionNumber}
            />

            {sheet && sheet.students.length === 0 ? (
              <EmptyState
                icon={Users}
                title="এই ব্যাচে কোনো সক্রিয় শিক্ষার্থী নেই"
                description="শিক্ষার্থী পাতা থেকে এই ব্যাচে শিক্ষার্থী নিবন্ধন করুন।"
              />
            ) : sheet ? (
              <AttendanceSheet
                key={`${sheet.batch.id}-${sheet.sessionDate}-${sheet.sessionNumber}-${sheet.existingSession?.id ?? "new"}`}
                batchId={sheet.batch.id}
                batchLabel={`${sheet.batch.className} — ${sheet.batch.name}`}
                sessionDate={sheet.sessionDate}
                sessionNumber={sheet.sessionNumber}
                students={sheet.students}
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

        {/* Audit Trail / Correction History */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-primary">
              <History className="h-5 w-5" aria-hidden="true" />
              <CardTitle>হাজিরা কার্যক্রম ও সংশোধনের ইতিহাস</CardTitle>
            </div>
            <CardDescription>
              প্রতিটি হাজিরা জমা ও সংশোধনের সময় ও ব্যবহারকারীর নাম স্বয়ংক্রিয়ভাবে
              সংরক্ষিত থাকে।
            </CardDescription>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                এখনো কোনো হাজিরা কার্যক্রম রেকর্ড হয়নি।
              </p>
            ) : (
              <div className="space-y-2.5">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-secondary/30 px-3.5 py-2.5 text-sm"
                  >
                    <div className="space-y-0.5">
                      <p className="font-bold text-foreground">
                        {item.studentName} (রোল {toBanglaDigits(item.rollNumber)})
                        — {item.batchName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.changedByName} •{" "}
                        {formatBanglaIsoDate(item.sessionDate)} •{" "}
                        {new Intl.DateTimeFormat("bn-BD", {
                          timeStyle: "short",
                          dateStyle: "short",
                          timeZone: "Asia/Dhaka",
                        }).format(item.changedAt)}
                        {item.reason ? ` • ${item.reason}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {item.previousStatus ? (
                        <>
                          <StatusBadge status={item.previousStatus} />
                          <span className="text-muted-foreground">→</span>
                        </>
                      ) : null}
                      <StatusBadge status={item.newStatus} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
