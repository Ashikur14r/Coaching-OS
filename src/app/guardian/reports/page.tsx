import { GraduationCap, Users } from "lucide-react";
import { EmptyState } from "@/components/design-system/empty-state";
import { ChildSwitcher } from "@/components/guardian/child-switcher";
import { PrintReportButton } from "@/components/guardian/print-report-button";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { summarizeAttendance } from "@/lib/attendance/rules";
import { requireRole } from "@/lib/auth/guards";
import { formatBanglaIsoDate, toBanglaDigits } from "@/lib/bangla";
import { formatCleanMarks } from "@/lib/exams/scoring";
import {
  describeAttendanceInBangla,
  describeExamPerformanceInBangla,
  resolveMonthRange,
} from "@/lib/guardian/progress";
import {
  getChildAttendanceInRange,
  getChildPublishedExams,
  getChildTeacherComments,
  listGuardianLinkedChildren,
  selectAuthorizedChild,
} from "@/services/guardian";

interface GuardianReportProps {
  searchParams: Promise<{ student?: string; month?: string }>;
}

/**
 * Print-friendly Monthly Progress Report (`window.print()` / Save as PDF).
 * Controls hide automatically in print mode via `.no-print`.
 */
export default async function GuardianMonthlyReportPage({
  searchParams,
}: GuardianReportProps) {
  const { user, membership } = await requireRole(["guardian"]);
  const params = await searchParams;

  const linkedChildren = await listGuardianLinkedChildren(
    membership.centerId,
    user.profileId,
  );
  const child = selectAuthorizedChild(linkedChildren, params.student);
  const month = resolveMonthRange(params.month);

  if (!child) {
    return (
      <AppShell
        role="guardian"
        centerName={membership.centerName}
        userName={user.fullName}
        showLogout
      >
        <EmptyState
          icon={Users}
          title="কোনো শিক্ষার্থী যুক্ত নেই"
          description="কোচিং সেন্টারের পরিচালকের সাথে যোগাযোগ করুন।"
        />
      </AppShell>
    );
  }

  const [attendance, monthExams, comments] = await Promise.all([
    getChildAttendanceInRange(
      membership.centerId,
      child.studentId,
      month.startDate,
      month.endDate,
    ),
    getChildPublishedExams(membership.centerId, child.studentId, {
      startDate: month.startDate,
      endDate: month.endDate,
    }),
    getChildTeacherComments(membership.centerId, child.studentId, 10),
  ]);

  const attSummary = summarizeAttendance(attendance);

  return (
    <AppShell
      role="guardian"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
      navQuerySuffix={`?student=${child.studentId}`}
    >
      <div className="space-y-6">
        <ChildSwitcher
          basePath="/guardian/reports"
          linkedChildren={linkedChildren}
          selectedStudentId={child.studentId}
          extraQuery={{ month: month.yearMonth }}
        />

        {/* Controls (hidden when printing) */}
        <Card className="no-print">
          <CardContent className="pt-5 flex flex-wrap items-end justify-between gap-3">
            <form
              method="GET"
              action="/guardian/reports"
              className="flex flex-wrap items-end gap-3"
            >
              <input type="hidden" name="student" value={child.studentId} />
              <div className="space-y-1.5">
                <Label htmlFor="report-month">প্রতিবেদনের মাস</Label>
                <Input
                  id="report-month"
                  name="month"
                  type="month"
                  defaultValue={month.yearMonth}
                />
              </div>
              <Button type="submit" variant="secondary">
                দেখুন
              </Button>
            </form>

            <PrintReportButton />
          </CardContent>
        </Card>

        {/* Printable Report Sheet */}
        <article className="rounded-2xl border-2 border-border bg-card p-5 sm:p-8 space-y-6 shadow-xs">
          {/* Formal Header */}
          <header className="border-b-2 border-border pb-4 text-center space-y-1">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <GraduationCap className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-extrabold text-foreground">
              {membership.centerName}
            </h1>
            <p className="text-base font-bold text-primary">
              মাসিক অগ্রগতি প্রতিবেদন — {month.banglaLabel}
            </p>
          </header>

          {/* Student Info */}
          <section className="grid grid-cols-2 gap-3 rounded-xl bg-secondary/40 p-4 text-sm sm:grid-cols-4">
            <div>
              <p className="text-xs text-muted-foreground">শিক্ষার্থীর নাম</p>
              <p className="font-bold text-foreground">{child.fullName}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">রোল নম্বর</p>
              <p className="font-bold text-foreground">
                {toBanglaDigits(child.rollNumber)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">শ্রেণি</p>
              <p className="font-bold text-foreground">{child.className}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">ব্যাচ</p>
              <p className="font-bold text-foreground">{child.batchName}</p>
            </div>
          </section>

          {/* 1. Attendance Section */}
          <section className="print-break-inside-avoid space-y-2">
            <h2 className="text-lg font-extrabold text-foreground border-b border-border pb-1">
              ১. মাসিক হাজিরা
            </h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-border p-3">
                <p className="text-xs text-muted-foreground">মোট ক্লাস</p>
                <p className="text-xl font-extrabold">
                  {toBanglaDigits(attSummary.total)}
                </p>
              </div>
              <div className="rounded-xl border border-status-present-border bg-status-present-bg/40 p-3">
                <p className="text-xs text-status-present-fg">উপস্থিত</p>
                <p className="text-xl font-extrabold text-status-present-fg">
                  {toBanglaDigits(attSummary.present)}
                </p>
              </div>
              <div className="rounded-xl border border-status-absent-border bg-status-absent-bg/40 p-3">
                <p className="text-xs text-status-absent-fg">অনুপস্থিত</p>
                <p className="text-xl font-extrabold text-status-absent-fg">
                  {toBanglaDigits(attSummary.absent)}
                </p>
              </div>
            </div>
            <p className="text-sm font-medium text-foreground/85 pt-1">
              {describeAttendanceInBangla(attSummary.present, attSummary.total)}
            </p>
          </section>

          {/* 2. Examination Results Section */}
          <section className="print-break-inside-avoid space-y-3">
            <h2 className="text-lg font-extrabold text-foreground border-b border-border pb-1">
              ২. প্রকাশিত পরীক্ষার ফলাফল ({month.banglaLabel})
            </h2>
            {monthExams.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                এই মাসে কোনো প্রকাশিত পরীক্ষার ফলাফল নেই।
              </p>
            ) : (
              <div className="space-y-4">
                {monthExams.map((exam) => (
                  <div
                    key={exam.examinationId}
                    className="rounded-xl border border-border p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-foreground">{exam.title}</p>
                      <span className="text-xs text-muted-foreground">
                        {formatBanglaIsoDate(exam.examDate)}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {exam.subjects.map((sub) => (
                        <div
                          key={sub.subjectName}
                          className="flex justify-between text-sm border-b border-border/60 pb-1 last:border-b-0"
                        >
                          <span>{sub.subjectName}</span>
                          <span className="font-bold">
                            {sub.isAbsent
                              ? "অনুপস্থিত"
                              : `${toBanglaDigits(formatCleanMarks(sub.obtainedMarks))} / ${toBanglaDigits(sub.maxMarks)}`}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs font-semibold text-primary pt-1">
                      {describeExamPerformanceInBangla(
                        exam.totalObtained,
                        exam.totalMax,
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. Teacher Comments Section */}
          <section className="print-break-inside-avoid space-y-2">
            <h2 className="text-lg font-extrabold text-foreground border-b border-border pb-1">
              ৩. শিক্ষকের মন্তব্য
            </h2>
            {comments.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                এখনো কোনো মন্তব্য যুক্ত হয়নি।
              </p>
            ) : (
              <ul className="space-y-2">
                {comments.slice(0, 5).map((c) => (
                  <li
                    key={c.id}
                    className="rounded-xl bg-secondary/35 px-4 py-3 text-sm"
                  >
                    <p className="text-foreground">{c.comment}</p>
                    <p className="mt-1 text-xs font-semibold text-muted-foreground">
                      — {c.teacherName}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Signature Footer */}
          <footer className="grid grid-cols-2 gap-6 pt-8 text-center text-xs font-semibold text-muted-foreground">
            <div className="border-t border-border pt-2">
              পরিচালক / শিক্ষকের স্বাক্ষর
            </div>
            <div className="border-t border-border pt-2">অভিভাবকের স্বাক্ষর</div>
          </footer>
        </article>
      </div>
    </AppShell>
  );
}
