import {
  Users,
  UserCheck,
  ClipboardCheck,
  HeartHandshake,
  Settings,
  Layers,
  Clock,
  Award,
  Banknote,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { AdminSetupChecklist } from "@/components/admin/setup-checklist";
import { ActionCard } from "@/components/design-system/action-card";
import { StatCard } from "@/components/design-system/stat-card";
import { requireRole } from "@/lib/auth/guards";
import { formatBanglaDate, toBanglaDigits } from "@/lib/bangla";
import { getAdminDashboardStats, getCenterProfile } from "@/services/admin";
import { getTodayAttendanceOverview } from "@/services/attendance";
import { getAdminMonthlyFeeSheet } from "@/services/fees";
import { listAccessibleExaminations } from "@/services/exams";
import { resolveMonthRange } from "@/lib/guardian/progress";

export default async function AdminDashboardPage() {
  const { user, membership } = await requireRole(["admin"]);
  const month = resolveMonthRange();
  const [stats, todayAttendance, centerProfile, fees, exams] = await Promise.all([
    getAdminDashboardStats(membership.centerId),
    getTodayAttendanceOverview(membership.centerId),
    getCenterProfile(membership.centerId),
    getAdminMonthlyFeeSheet(membership.centerId, month.yearMonth),
    listAccessibleExaminations(membership.centerId, user.profileId, "admin"),
  ]);
  const draftCount = exams.filter((exam) => exam.status === "draft").length;

  return (
    <AppShell
      role="admin"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
    >
      <div className="space-y-6">
        {/* Clean Editorial Greeting Header (replaces bulky welcome banner) */}
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wide text-primary">
              {formatBanglaDate(new Date())} • {membership.centerName}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              স্বাগতম, {user.fullName}
            </h1>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-status-present-border bg-status-present-bg/70 px-3 py-1 text-xs font-bold text-status-present-fg">
            <span className="h-2 w-2 rounded-full bg-status-present-fg" />
            <span>সেন্টার সক্রিয়</span>
          </span>
        </header>

        {/* Day-1 Guided Setup Checklist (auto-hides once essential steps are complete) */}
        <AdminSetupChecklist
          hasCenterAddressOrPhone={Boolean(
            centerProfile?.address?.trim() || centerProfile?.phone?.trim(),
          )}
          hasClassesAndBatches={stats.activeClasses > 0 && stats.activeBatches > 0}
          hasTeachers={stats.activeTeachers > 0}
          hasStudents={stats.activeStudents > 0}
          hasGuardians={stats.totalGuardians > 0}
        />

        {/* Live KPI Cards */}
        <section
          aria-label="সেন্টার সারাংশ"
          className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        >
          <StatCard
            label="সক্রিয় শিক্ষার্থী"
            value={toBanglaDigits(stats.activeStudents)}
            icon={Users}
            tone="primary"
          />
          <StatCard
            label="সক্রিয় শিক্ষক"
            value={toBanglaDigits(stats.activeTeachers)}
            icon={UserCheck}
            tone="neutral"
          />
          <StatCard
            label="আজকের উপস্থিত"
            value={toBanglaDigits(todayAttendance.presentCount)}
            helperText={`অনুপস্থিত ${toBanglaDigits(todayAttendance.absentCount)} জন`}
            icon={ClipboardCheck}
            tone="present"
          />
          <StatCard
            label="বাকি হাজিরা (ব্যাচ)"
            value={toBanglaDigits(todayAttendance.pendingBatches)}
            helperText={`জমা হয়েছে ${toBanglaDigits(todayAttendance.submittedBatches)}/${toBanglaDigits(todayAttendance.totalBatches)}`}
            icon={Clock}
            tone={todayAttendance.pendingBatches > 0 ? "pending" : "present"}
          />
        </section>

        {/* Primary Actions: Attendance, Exams & Monthly Fees */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ActionCard
            href="/admin/attendance"
            title="আজকের হাজিরা দেখুন বা নিন"
            description="সব ব্যাচের দৈনিক হাজিরা, সংশোধন ও অডিট ইতিহাস"
            icon={ClipboardCheck}
            badgeText={
              todayAttendance.totalBatches === 0
                ? "ব্যাচ নেই"
                : todayAttendance.pendingBatches > 0
                  ? `${toBanglaDigits(todayAttendance.pendingBatches)}টি বাকি`
                  : "সম্পন্ন ✓"
            }
            accent="present"
          />
          <ActionCard
            href="/admin/exams"
            title="পরীক্ষা, নম্বর ও মন্তব্য"
            description="পরীক্ষা তৈরি, নম্বর এন্ট্রি, ফলাফল প্রকাশ ও মন্তব্য"
            badgeText={draftCount > 0 ? `${toBanglaDigits(draftCount)}টি খসড়া` : undefined}
            icon={Award}
            accent="primary"
          />
          <ActionCard
            href="/admin/fees"
            title="মাসিক বেতন"
            description={`${month.banglaLabel} মাসে বেতন বাকি ${toBanglaDigits(fees.dueCount)} জনের`}
            badgeText={`৳${toBanglaDigits(fees.totalCollectedTaka)} আদায়`}
            icon={Banknote}
            accent="pending"
          />
        </div>

        {/* 1-Tap Today's Pending Batches (super fast for solo tutors & multi-batch admins) */}
        {todayAttendance.pendingBatchList.length > 0 ? (
          <section aria-label="আজকের বাকি ব্যাচ" className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-foreground">
                আজকের বাকি হাজিরা — ১ ট্যাপে নিন
              </h2>
              <span className="text-xs font-bold text-status-pending-fg">
                {toBanglaDigits(todayAttendance.pendingBatchList.length)}টি ব্যাচ
                বাকি
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {todayAttendance.pendingBatchList.map((batch) => (
                <ActionCard
                  key={batch.id}
                  href={`/admin/attendance?batch=${batch.id}`}
                  title={`${batch.className} — ${batch.name}`}
                  description={
                    batch.defaultStartTime && batch.defaultEndTime
                      ? `সময়: ${batch.defaultStartTime.slice(0, 5)} – ${batch.defaultEndTime.slice(0, 5)}`
                      : "হাজিরা নিতে ট্যাপ করুন"
                  }
                  icon={ClipboardCheck}
                  accent="pending"
                />
              ))}
            </div>
          </section>
        ) : null}

        {/* Visual-First Management Shortcuts */}
        <section aria-label="প্রধান ব্যবস্থাপনা" className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            কোচিং ব্যবস্থাপনা
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ActionCard
              href="/admin/settings"
              title="শ্রেণি, ব্যাচ ও সেন্টার তথ্য"
              description="শ্রেণি ও ব্যাচ তৈরি করুন, ক্লাসের সময় ঠিক করুন এবং ডাটা ব্যাকআপ নিন"
              icon={Layers}
              badgeText={`${toBanglaDigits(stats.activeBatches)}টি ব্যাচ`}
              accent="primary"
            />
            <ActionCard
              href="/admin/teachers"
              title="শিক্ষক ব্যবস্থাপনা"
              description="নতুন শিক্ষক যুক্ত করুন, লগইন তথ্য কপি করুন এবং ব্যাচ নির্ধারণ করুন"
              icon={UserCheck}
              badgeText={`${toBanglaDigits(stats.activeTeachers)} জন`}
              accent="primary"
            />
            <ActionCard
              href="/admin/students"
              title="শিক্ষার্থী নিবন্ধন ও তালিকা"
              description="নতুন শিক্ষার্থী ভর্তি করুন, রোল ও ব্যাচ অনুযায়ী তালিকা দেখুন"
              icon={Users}
              badgeText={`${toBanglaDigits(stats.activeStudents)} জন`}
              accent="primary"
            />
            <ActionCard
              href="/admin/guardians"
              title="অভিভাবক ও সন্তান যুক্তকরণ"
              description="অভিভাবক অ্যাকাউন্ট তৈরি করুন এবং এক বা একাধিক সন্তানের সাথে যুক্ত করুন"
              icon={HeartHandshake}
              badgeText={`${toBanglaDigits(stats.totalGuardians)} জন`}
              accent="primary"
            />
          </div>

          <ActionCard
            href="/admin/settings#backup"
            title="সেন্টারের ডাটা ব্যাকআপ ডাউনলোড"
            description="যেকোনো সময় ১ ক্লিকে আপনার সেন্টারের সম্পূর্ণ তথ্যের ব্যাকআপ (JSON) সংরক্ষণ করুন"
            icon={Settings}
            accent="primary"
          />
        </section>
      </div>
    </AppShell>
  );
}
