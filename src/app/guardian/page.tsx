import {
  Award,
  Banknote,
  ClipboardCheck,
  FileBarChart2,
  KeyRound,
  MessageSquare,
  Users,
} from "lucide-react";
import { ActionCard } from "@/components/design-system/action-card";
import { EmptyState } from "@/components/design-system/empty-state";
import { StatCard } from "@/components/design-system/stat-card";
import { StatusBadge } from "@/components/design-system/status-badge";
import { ChildSwitcher } from "@/components/guardian/child-switcher";
import { AppShell } from "@/components/layout/app-shell";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { summarizeAttendance } from "@/lib/attendance/rules";
import { requireRole } from "@/lib/auth/guards";
import { formatBanglaDate, toBanglaDigits } from "@/lib/bangla";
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
import { getChildFeeForMonth } from "@/services/fees";

interface GuardianDashboardProps {
  searchParams: Promise<{ student?: string }>;
}

export default async function GuardianDashboardPage({
  searchParams,
}: GuardianDashboardProps) {
  const { user, membership } = await requireRole(["guardian"]);
  const params = await searchParams;

  const linkedChildren = await listGuardianLinkedChildren(
    membership.centerId,
    user.profileId,
  );
  const child = selectAuthorizedChild(linkedChildren, params.student);

  if (!child) {
    return (
      <AppShell
        role="guardian"
        centerName={membership.centerName}
        userName={user.fullName}
        showLogout
      >
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-extrabold">
                স্বাগতম, {user.fullName}
              </CardTitle>
              <CardDescription>{membership.centerName}</CardDescription>
            </CardHeader>
          </Card>

          <EmptyState
            icon={Users}
            title="এখনো কোনো শিক্ষার্থী যুক্ত হয়নি"
            description="কোচিং সেন্টারের পরিচালক আপনার অ্যাকাউন্টের সাথে সন্তানের নাম যুক্ত করলে এখান থেকে হাজিরা, পরীক্ষার ফল ও মাসিক প্রতিবেদন দেখতে পারবেন।"
          />
        </div>
      </AppShell>
    );
  }

  const currentMonth = resolveMonthRange();
  const [monthAttendance, publishedExams, teacherComments, monthFee] =
    await Promise.all([
      getChildAttendanceInRange(
        membership.centerId,
        child.studentId,
        currentMonth.startDate,
        currentMonth.endDate,
      ),
      getChildPublishedExams(membership.centerId, child.studentId),
      getChildTeacherComments(membership.centerId, child.studentId, 5),
      getChildFeeForMonth(
        membership.centerId,
        child.studentId,
        currentMonth.yearMonth,
      ),
    ]);

  const attSummary = summarizeAttendance(monthAttendance);
  const latestExam = publishedExams[0] ?? null;
  const studentQuery = `?student=${child.studentId}`;

  return (
    <AppShell
      role="guardian"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
      navQuerySuffix={studentQuery}
    >
      <div className="space-y-6">
        <ChildSwitcher
          basePath="/guardian"
          linkedChildren={linkedChildren}
          selectedStudentId={child.studentId}
        />

        {/* Plain Bangla Progress Overview */}
        <Card className="border-primary/20 bg-gradient-to-br from-card to-accent/25">
          <CardHeader>
            <StatusBadge
              status="active"
              labelOverride={`${currentMonth.banglaLabel} — পড়াশোনার অগ্রগতি`}
            />
            <CardTitle className="pt-1 text-2xl font-extrabold">
              {child.fullName}-এর অগ্রগতি
            </CardTitle>
            <CardDescription className="text-base text-foreground/85 leading-relaxed">
              {describeAttendanceInBangla(attSummary.present, attSummary.total)}
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Visual KPI Cards */}
        <section
          aria-label="সারাংশ"
          className="grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          <StatCard
            label={`${currentMonth.banglaLabel} হাজিরা`}
            value={
              attSummary.total > 0
                ? `${toBanglaDigits(attSummary.present)}/${toBanglaDigits(attSummary.total)}`
                : "০"
            }
            helperText={
              attSummary.total > 0
                ? `অনুপস্থিত ${toBanglaDigits(attSummary.absent)} দিন`
                : "এখনো হাজিরা নেই"
            }
            icon={ClipboardCheck}
            tone="present"
          />
          <StatCard
            label="প্রকাশিত পরীক্ষা"
            value={toBanglaDigits(publishedExams.length)}
            helperText={latestExam ? latestExam.title : "কোনো পরীক্ষা প্রকাশিত হয়নি"}
            icon={Award}
            tone="primary"
          />
          <StatCard
            label="শিক্ষকের মন্তব্য"
            value={toBanglaDigits(teacherComments.length)}
            helperText="সাম্প্রতিক পরামর্শ"
            icon={MessageSquare}
            tone="neutral"
          />
          <StatCard
            label={`${currentMonth.banglaLabel} বেতন`}
            value={monthFee.status === "paid" ? "পরিশোধিত ✓" : "বাকি আছে"}
            helperText={
              monthFee.status === "paid"
                ? `৳${toBanglaDigits(monthFee.amount)}${monthFee.paidAt ? ` • ${formatBanglaDate(monthFee.paidAt)}` : ""}`
                : "কোচিংয়ে পরিশোধ করলে এখানে দেখা যাবে"
            }
            icon={Banknote}
            tone={monthFee.status === "paid" ? "present" : "pending"}
          />
        </section>

        {/* Quick Navigation Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ActionCard
            href={`/guardian/reports${studentQuery}`}
            title="মাসিক প্রতিবেদন দেখুন ও প্রিন্ট করুন"
            description={`${currentMonth.banglaLabel}-এর সম্পূর্ণ হাজিরা, পরীক্ষার ফল ও মন্তব্য একসাথে দেখুন`}
            icon={FileBarChart2}
            accent="primary"
          />
          <ActionCard
            href={`/guardian/attendance${studentQuery}`}
            title="বিস্তারিত হাজিরা দেখুন"
            description="কোন দিন উপস্থিত আর কোন দিন অনুপস্থিত ছিল তা তারিখ অনুযায়ী দেখুন"
            icon={ClipboardCheck}
            accent="present"
          />
        </div>

        {/* Latest Published Exam Preview */}
        {latestExam ? (
          <Card>
            <CardHeader>
              <CardTitle>সর্বশেষ পরীক্ষার ফল: {latestExam.title}</CardTitle>
              <CardDescription>
                {describeExamPerformanceInBangla(
                  latestExam.totalObtained,
                  latestExam.totalMax,
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {latestExam.subjects.map((sub) => (
                <div
                  key={sub.subjectName}
                  className="flex items-center justify-between rounded-xl bg-secondary/40 px-3.5 py-2.5 text-sm font-semibold"
                >
                  <span>{sub.subjectName}</span>
                  <span>
                    {sub.isAbsent
                      ? "অনুপস্থিত"
                      : `${toBanglaDigits(formatCleanMarks(sub.obtainedMarks))} / ${toBanglaDigits(sub.maxMarks)}`}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : null}

        {/* Latest Teacher Comments */}
        {teacherComments.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>শিক্ষকের সাম্প্রতিক মন্তব্য</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {teacherComments.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-border bg-secondary/30 p-3.5 space-y-1"
                >
                  <p className="text-sm text-foreground leading-relaxed">
                    {item.comment}
                  </p>
                  <p className="text-xs font-semibold text-muted-foreground">
                    — {item.teacherName}
                    {item.examTitle ? ` • ${item.examTitle}` : ""} •{" "}
                    {formatBanglaDate(item.createdAt)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : null}
        {/* Optional Password Change Link for Guardians */}
        <ActionCard
          href="/change-password"
          title="পাসওয়ার্ড পরিবর্তন করুন (ঐচ্ছিক)"
          description="চাইলে নিজের পছন্দের নতুন পাসওয়ার্ড সেট করে নিতে পারেন"
          icon={KeyRound}
          accent="primary"
        />
      </div>
    </AppShell>
  );
}
