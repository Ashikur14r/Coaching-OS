import Link from "next/link";
import { Banknote, CheckCircle2, Clock, Users } from "lucide-react";
import { EmptyState } from "@/components/design-system/empty-state";
import { StatCard } from "@/components/design-system/stat-card";
import { FeeSheet } from "@/components/fees/fee-sheet";
import { BanglaMonthPicker } from "@/components/guardian/bangla-month-picker";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/guards";
import { toBanglaDigits } from "@/lib/bangla";
import { resolveMonthRange } from "@/lib/guardian/progress";
import { listClassesAndBatches } from "@/services/admin";
import { getAdminMonthlyFeeSheet } from "@/services/fees";

interface AdminFeesPageProps {
  searchParams: Promise<{ month?: string; batch?: string }>;
}

export default async function AdminFeesPage({
  searchParams,
}: AdminFeesPageProps) {
  const { user, membership } = await requireRole(["admin"]);
  const params = await searchParams;
  const month = resolveMonthRange(params.month);

  const [sheet, { batches }] = await Promise.all([
    getAdminMonthlyFeeSheet(membership.centerId, month.yearMonth),
    listClassesAndBatches(membership.centerId),
  ]);

  return (
    <AppShell
      role="admin"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
    >
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">
            মাসিক বেতন ব্যবস্থাপনা
          </h1>
          <p className="text-sm text-muted-foreground">
            প্রতি মাসে কোন শিক্ষার্থীর বেতন পরিশোধ হয়েছে আর কার বাকি আছে তা সহজে
            হিসাব রাখুন।
          </p>
        </div>

        {/* Bangla Month Picker */}
        <Card>
          <CardContent className="pt-5">
            <BanglaMonthPicker
              actionPath="/admin/fees"
              currentYearMonth={month.yearMonth}
              label="বেতনের মাস নির্বাচন করুন"
            />
          </CardContent>
        </Card>

        {/* Monthly Summary KPIs */}
        <section
          aria-label="মাসিক বেতনের সারাংশ"
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <StatCard
            label={`মোট আদায় (${month.banglaLabel})`}
            value={`৳${toBanglaDigits(sheet.totalCollectedTaka)}`}
            icon={Banknote}
            tone="primary"
          />
          <StatCard
            label="পরিশোধিত"
            value={`${toBanglaDigits(sheet.paidCount)} জন`}
            helperText={`মোট ${toBanglaDigits(sheet.totalStudents)} জনের মধ্যে`}
            icon={CheckCircle2}
            tone="present"
          />
          <StatCard
            label="বাকি আছে"
            value={`${toBanglaDigits(sheet.dueCount)} জন`}
            icon={Clock}
            tone={sheet.dueCount > 0 ? "pending" : "present"}
          />
        </section>

        {/* Fee Sheet or Empty State */}
        {sheet.totalStudents === 0 ? (
          <EmptyState
            icon={Users}
            title="এখনো কোনো শিক্ষার্থী যুক্ত হয়নি"
            description="মাসিক বেতন হিসাব করতে প্রথমে শিক্ষার্থী নিবন্ধন করুন।"
            action={
              <Button asChild>
                <Link href="/admin/students">শিক্ষার্থী যোগ করুন</Link>
              </Button>
            }
          />
        ) : (
          <FeeSheet
            key={month.yearMonth}
            feeMonth={month.yearMonth}
            monthLabel={month.banglaLabel}
            students={sheet.students}
            batches={batches.map((b) => ({
              id: b.id,
              name: b.name,
              className: b.className,
            }))}
            initialBatchId={params.batch ?? ""}
          />
        )}
      </div>
    </AppShell>
  );
}
