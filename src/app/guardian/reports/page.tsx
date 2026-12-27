import { GraduationCap, Users, Phone, MapPin } from "lucide-react";
import { EmptyState } from "@/components/design-system/empty-state";
import { StatusBadge } from "@/components/design-system/status-badge";
import { BanglaMonthPicker } from "@/components/guardian/bangla-month-picker";
import { ChildSwitcher } from "@/components/guardian/child-switcher";
import { PrintReportButton } from "@/components/guardian/print-report-button";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { summarizeAttendance } from "@/lib/attendance/rules";
import { requireRole } from "@/lib/auth/guards";
import {
  formatBanglaDate,
  formatBanglaIsoDate,
  toBanglaDigits,
} from "@/lib/bangla";
import { evaluateMarkOutcome, formatCleanMarks } from "@/lib/exams/scoring";
import {
  describeAttendanceInBangla,
  describeExamPerformanceInBangla,
  resolveMonthRange,
} from "@/lib/guardian/progress";
import { formatLocalBangladeshPhone } from "@/lib/phone";
import { getCenterProfile } from "@/services/admin";
import {
  getChildAttendanceInRange,
  getChildPublishedExams,
  getChildTeacherComments,
  listGuardianLinkedChildren,
  selectAuthorizedChild,
} from "@/services/guardian";
import { getChildFeeForMonth } from "@/services/fees";

interface GuardianReportProps {
  searchParams: Promise<{ student?: string; month?: string }>;
}

/**
 * Print-friendly Monthly Progress Report (`window.print()` / Save as PDF).
 * Includes center contact info, absent date list, pass marks/status, and dated exam comments.
 */
export default async function GuardianMonthlyReportPage({
  searchParams,
}: GuardianReportProps) {
  const { user, membership } = await requireRole(["guardian"]);
  const params = await searchParams;

  const [linkedChildren, centerProfile] = await Promise.all([
    listGuardianLinkedChildren(membership.centerId, user.profileId),
    getCenterProfile(membership.centerId),
  ]);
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

  const [attendance, monthExams, comments, monthFee] = await Promise.all([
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
    getChildTeacherComments(membership.centerId, child.studentId, 10, {
      startDate: month.startDate,
      endDate: month.endDate,
    }),
    getChildFeeForMonth(membership.centerId, child.studentId, month.yearMonth),
  ]);

  const attSummary = summarizeAttendance(attendance);
  const absentDates = attendance
    .filter((r) => r.status === "absent")
    .map((r) => formatBanglaIsoDate(r.sessionDate));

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

        {/* Month Picker (hidden when printing) */}
        <Card className="no-print">
          <CardContent className="pt-5">
            <BanglaMonthPicker
              actionPath="/guardian/reports"
              studentId={child.studentId}
              currentYearMonth={month.yearMonth}
              label="প্রতিবেদনের মাস"
            />
          </CardContent>
        </Card>

        {/* Printable Report Sheet */}
        <article className="rounded-[24px] border border-black/[0.08] bg-card p-5 sm:p-8 space-y-6 shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_32px_-16px_rgba(0,0,0,0.08)]">
          {/* Formal Header with Coaching Center Contact Info */}
          <header className="border-b-2 border-border pb-4 text-center space-y-1.5">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <GraduationCap className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-extrabold text-foreground">
              {centerProfile?.name ?? membership.centerName}
            </h1>
            {centerProfile?.phone || centerProfile?.address ? (
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-medium text-muted-foreground">
                {centerProfile.phone ? (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    {toBanglaDigits(
                      formatLocalBangladeshPhone(centerProfile.phone),
                    )}
                  </span>
                ) : null}
                {centerProfile.address ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {centerProfile.address}
                  </span>
                ) : null}
              </div>
            ) : null}
            <p className="pt-1 text-base font-bold text-primary">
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

          {/* 1. Attendance Section (with specific absent dates) */}
          <section className="print-break-inside-avoid space-y-2.5">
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
            {absentDates.length > 0 ? (
              <div className="rounded-xl border border-status-absent-border bg-status-absent-bg/30 px-3.5 py-2.5 text-sm">
                <span className="font-bold text-status-absent-fg">
                  অনুপস্থিতির তারিখসমূহ:{" "}
                </span>
                <span className="font-medium text-foreground">
                  {absentDates.join(" • ")}
                </span>
              </div>
            ) : null}
          </section>

          {/* 2. Examination Results Section (with pass marks & Pass/Fail status) */}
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
                    className="rounded-xl border border-border p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-foreground">{exam.title}</p>
                      <span className="text-xs text-muted-foreground">
                        {formatBanglaIsoDate(exam.examDate)}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {exam.subjects.map((sub) => {
                        const outcome = evaluateMarkOutcome(
                          sub.obtainedMarks,
                          sub.isAbsent,
                          sub.passMarks,
                        );
                        return (
                          <div
                            key={sub.subjectName}
                            className="flex flex-wrap items-center justify-between gap-2 text-sm border-b border-border/60 pb-2 last:border-b-0 last:pb-0"
                          >
                            <div>
                              <span className="font-semibold text-foreground">
                                {sub.subjectName}
                              </span>
                              {sub.passMarks !== null ? (
                                <span className="ml-2 text-xs text-muted-foreground">
                                  (পাশ: {toBanglaDigits(sub.passMarks)})
                                </span>
                              ) : null}
                            </div>

                            <div className="flex items-center gap-2">
                              {!sub.isAbsent ? (
                                <span className="font-bold text-foreground">
                                  {toBanglaDigits(
                                    formatCleanMarks(sub.obtainedMarks),
                                  )}{" "}
                                  / {toBanglaDigits(sub.maxMarks)}
                                </span>
                              ) : null}
                              {outcome === "absent" ? (
                                <StatusBadge status="absent" />
                              ) : sub.passMarks !== null &&
                                outcome === "failed" ? (
                                <StatusBadge
                                  status="pending"
                                  labelOverride="আরও চর্চা প্রয়োজন"
                                />
                              ) : sub.passMarks !== null &&
                                outcome === "passed" ? (
                                <StatusBadge
                                  status="present"
                                  labelOverride="উত্তীর্ণ"
                                />
                              ) : null}
                            </div>
                          </div>
                        );
                      })}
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

          {/* 3. Teacher Comments Section (with exam name & date) */}
          <section className="print-break-inside-avoid space-y-2">
            <h2 className="text-lg font-extrabold text-foreground border-b border-border pb-1">
              ৩. শিক্ষকের মন্তব্য
            </h2>
            {comments.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {month.banglaLabel} মাসে কোনো শিক্ষকের মন্তব্য যুক্ত হয়নি।
              </p>
            ) : (
              <ul className="space-y-2">
                {comments.slice(0, 5).map((c) => (
                  <li
                    key={c.id}
                    className="rounded-xl bg-secondary/35 px-4 py-3 text-sm"
                  >
                    <p className="text-foreground leading-relaxed">
                      {c.comment}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-muted-foreground">
                      — {c.teacherName}
                      {c.examTitle ? ` • ${c.examTitle}` : ""} •{" "}
                      {formatBanglaDate(c.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 4. Monthly Tuition Fee Status */}
          <section className="print-break-inside-avoid space-y-2">
            <h2 className="text-lg font-extrabold text-foreground border-b border-border pb-1">
              ৪. মাসিক বেতন ({month.banglaLabel})
            </h2>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-secondary/30 px-4 py-3 text-sm">
              <div>
                <p className="font-bold text-foreground">
                  {monthFee.status === "paid"
                    ? `৳${toBanglaDigits(monthFee.amount)} পরিশোধ করা হয়েছে`
                    : "এই মাসের বেতন এখনো পরিশোধ করা হয়নি"}
                </p>
                {monthFee.status === "paid" && monthFee.paidAt ? (
                  <p className="text-xs text-muted-foreground">
                    পরিশোধের তারিখ: {formatBanglaDate(monthFee.paidAt)}
                    {monthFee.note ? ` • ${monthFee.note}` : ""}
                  </p>
                ) : null}
              </div>
              <StatusBadge
                status={monthFee.status === "paid" ? "present" : "pending"}
                labelOverride={
                  monthFee.status === "paid" ? "পরিশোধিত ✓" : "বাকি আছে"
                }
              />
            </div>
          </section>

          {/* Signature Footer */}
          <footer className="grid grid-cols-2 gap-6 pt-8 text-center text-xs font-semibold text-muted-foreground">
            <div className="border-t border-border pt-2">
              পরিচালক / শিক্ষকের স্বাক্ষর
            </div>
            <div className="border-t border-border pt-2">অভিভাবকের স্বাক্ষর</div>
          </footer>
        </article>

        {/* Print / Save as PDF Action at Bottom (hidden when printing) */}
        <div className="no-print flex justify-center sm:justify-end pt-1">
          <PrintReportButton />
        </div>
      </div>
    </AppShell>
  );
}
