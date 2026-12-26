import { ClipboardCheck, Users } from "lucide-react";
import { EmptyState } from "@/components/design-system/empty-state";
import { StatusBadge } from "@/components/design-system/status-badge";
import { ChildSwitcher } from "@/components/guardian/child-switcher";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { summarizeAttendance } from "@/lib/attendance/rules";
import { requireRole } from "@/lib/auth/guards";
import { formatBanglaIsoDate, toBanglaDigits } from "@/lib/bangla";
import {
  describeAttendanceInBangla,
  resolveMonthRange,
} from "@/lib/guardian/progress";
import {
  getChildAttendanceInRange,
  listGuardianLinkedChildren,
  selectAuthorizedChild,
} from "@/services/guardian";

interface GuardianAttendanceProps {
  searchParams: Promise<{ student?: string; month?: string }>;
}

export default async function GuardianAttendancePage({
  searchParams,
}: GuardianAttendanceProps) {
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

  const records = await getChildAttendanceInRange(
    membership.centerId,
    child.studentId,
    month.startDate,
    month.endDate,
  );
  const summary = summarizeAttendance(records);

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
          basePath="/guardian/attendance"
          linkedChildren={linkedChildren}
          selectedStudentId={child.studentId}
          extraQuery={{ month: month.yearMonth }}
        />

        {/* Month Selector */}
        <Card>
          <CardContent className="pt-5">
            <form
              method="GET"
              action="/guardian/attendance"
              className="flex flex-wrap items-end gap-3"
            >
              <input type="hidden" name="student" value={child.studentId} />
              <div className="flex-1 min-w-48 space-y-1.5">
                <Label htmlFor="att-month">মাস নির্বাচন করুন</Label>
                <Input
                  id="att-month"
                  name="month"
                  type="month"
                  defaultValue={month.yearMonth}
                />
              </div>
              <Button type="submit">দেখুন</Button>
            </form>
          </CardContent>
        </Card>

        {/* Plain Bangla Summary */}
        <Card>
          <CardHeader>
            <CardTitle>{month.banglaLabel} — হাজিরা সারাংশ</CardTitle>
            <CardDescription className="text-base text-foreground/85">
              {describeAttendanceInBangla(summary.present, summary.total)}
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Daily Attendance Records */}
        {records.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title={`${month.banglaLabel} মাসে কোনো হাজিরা নেই`}
            description="অন্য মাস নির্বাচন করে পূর্বের হাজিরা দেখতে পারেন।"
          />
        ) : (
          <div className="space-y-2.5">
            {records.map((rec) => (
              <div
                key={rec.recordId}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3.5"
              >
                <div>
                  <p className="font-bold text-foreground">
                    {formatBanglaIsoDate(rec.sessionDate)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {rec.batchName}
                    {rec.sessionNumber > 1
                      ? ` • ক্লাস সেশন ${toBanglaDigits(rec.sessionNumber)}`
                      : ""}
                  </p>
                </div>
                <StatusBadge status={rec.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
