import Link from "next/link";
import { Users, Power, Trash2, Search } from "lucide-react";
import {
  softDeleteStudentAction,
  toggleStudentStatusAction,
} from "@/actions/admin";
import { StudentEditPanel } from "@/components/admin/student-edit-panel";
import { StudentRegisterToggle } from "@/components/admin/student-register-toggle";
import { ConfirmSubmitButton } from "@/components/design-system/confirm-submit-button";
import { EmptyState } from "@/components/design-system/empty-state";
import { StatusBadge } from "@/components/design-system/status-badge";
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
import { getDhakaTodayIso } from "@/lib/attendance/rules";
import { requireRole } from "@/lib/auth/guards";
import { toBanglaDigits, toEnglishDigits } from "@/lib/bangla";
import { formatLocalBangladeshPhone } from "@/lib/phone";
import {
  listClassesAndBatches,
  listStudentsWithGuardians,
} from "@/services/admin";
import { cn } from "@/lib/utils";

interface StudentsPageProps {
  searchParams: Promise<{ batch?: string; q?: string }>;
}

export default async function AdminStudentsPage({
  searchParams,
}: StudentsPageProps) {
  const { user, membership } = await requireRole(["admin"]);
  const params = await searchParams;
  const activeBatchFilter = params.batch ?? undefined;
  const rawQuery = (params.q ?? "").trim();

  const [{ classes, batches }, allStudents] = await Promise.all([
    listClassesAndBatches(membership.centerId),
    listStudentsWithGuardians(membership.centerId, activeBatchFilter),
  ]);

  const normalizedQuery = toEnglishDigits(rawQuery).toLowerCase();
  const students = normalizedQuery
    ? allStudents.filter(
        (s) =>
          s.fullName.toLowerCase().includes(normalizedQuery) ||
          toEnglishDigits(s.rollNumber).toLowerCase().includes(normalizedQuery),
      )
    : allStudents;

  const todayIso = getDhakaTodayIso();

  return (
    <AppShell
      role="admin"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
    >
      <div className="space-y-6">
        {/* Header + "+ নতুন শিক্ষার্থী" Toggleable Registration Form */}
        <StudentRegisterToggle
          classes={classes}
          batches={batches}
          todayIso={todayIso}
        />

        {/* Search & Batch Filter */}
        <div className="space-y-3">
          <form
            method="GET"
            action="/admin/students"
            className="flex flex-wrap gap-2"
          >
            {activeBatchFilter ? (
              <input type="hidden" name="batch" value={activeBatchFilter} />
            ) : null}
            <div className="relative flex-1 min-w-52">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                name="q"
                defaultValue={rawQuery}
                aria-label="নাম বা রোল দিয়ে শিক্ষার্থী খুঁজুন"
                placeholder="নাম বা রোল নম্বর লিখে খুঁজুন..."
                className="pl-10"
              />
            </div>
            <Button type="submit" variant="secondary">
              খুঁজুন
            </Button>
            {rawQuery ? (
              <Button asChild variant="ghost">
                <Link
                  href={
                    activeBatchFilter
                      ? `/admin/students?batch=${activeBatchFilter}`
                      : "/admin/students"
                  }
                >
                  রিসেট
                </Link>
              </Button>
            ) : null}
          </form>

          {batches.length > 0 ? (
            <div
              className="flex flex-wrap gap-2"
              role="navigation"
              aria-label="ব্যাচ ফিল্টার"
            >
              <Link
                href={
                  rawQuery
                    ? `/admin/students?q=${encodeURIComponent(rawQuery)}`
                    : "/admin/students"
                }
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-bold transition-colors",
                  !activeBatchFilter
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-secondary",
                )}
              >
                সব ব্যাচ
              </Link>
              {batches.map((batch) => (
                <Link
                  key={batch.id}
                  href={`/admin/students?batch=${batch.id}${
                    rawQuery ? `&q=${encodeURIComponent(rawQuery)}` : ""
                  }`}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-bold transition-colors",
                    activeBatchFilter === batch.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-secondary",
                  )}
                >
                  {batch.className} — {batch.name}
                </Link>
              ))}
            </div>
          ) : null}
        </div>

        {/* Student List */}
        <section aria-label="শিক্ষার্থীর তালিকা" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-2">
            <h2 className="text-lg font-bold text-foreground">শিক্ষার্থীর তালিকা</h2>
            <p className="text-sm font-semibold text-muted-foreground">
              {toBanglaDigits(students.length)} জন পাওয়া গেছে
            </p>
          </div>

          {students.length === 0 ? (
            <EmptyState
              icon={Users}
              title="কোনো শিক্ষার্থী পাওয়া যায়নি"
              description={rawQuery
                ? "অন্য নাম বা রোল দিয়ে খুঁজুন, অথবা ব্যাচ ফিল্টার বদলান।"
                : "নতুন শিক্ষার্থী নিবন্ধন করুন অথবা অন্য ব্যাচ বাছাই করুন।"}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {students.map((student) => (
                <Card key={student.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-accent px-2 text-sm font-extrabold text-primary">
                            রোল {toBanglaDigits(student.rollNumber)}
                          </span>
                          <CardTitle className="truncate">
                            {student.fullName}
                          </CardTitle>
                        </div>
                        <CardDescription className="mt-1">
                          {student.className} • {student.batchName}
                          {student.monthlyFee !== null
                            ? ` • বেতন ৳${toBanglaDigits(student.monthlyFee)}/মাস`
                            : ""}
                          {student.schoolName ? ` • ${student.schoolName}` : ""}
                        </CardDescription>
                      </div>
                      <StatusBadge status={student.status} />
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    <div className="rounded-xl bg-secondary/50 px-3 py-2 text-sm">
                      <span className="font-semibold text-muted-foreground">
                        অভিভাবক:{" "}
                      </span>
                      {student.guardians.length === 0 ? (
                        <span className="text-status-pending-fg font-semibold">
                          যুক্ত করা হয়নি
                        </span>
                      ) : (
                        <span className="font-medium text-foreground">
                          {student.guardians
                            .map(
                              (g) =>
                                `${g.guardianName} (${g.relationship}${
                                  g.guardianPhone
                                    ? ` • ${formatLocalBangladeshPhone(g.guardianPhone)}`
                                    : ""
                                })`,
                            )
                            .join(", ")}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <StudentEditPanel
                        studentId={student.id}
                        defaultFullName={student.fullName}
                        defaultRollNumber={student.rollNumber}
                        defaultBatchId={student.batchId}
                        defaultMonthlyFee={student.monthlyFee}
                        defaultSchoolName={student.schoolName ?? ""}
                        batches={batches}
                      />

                      <form action={toggleStudentStatusAction}>
                        <input
                          type="hidden"
                          name="studentId"
                          value={student.id}
                        />
                        <input
                          type="hidden"
                          name="nextStatus"
                          value={
                            student.status === "active" ? "inactive" : "active"
                          }
                        />
                        <Button type="submit" variant="outline" size="sm">
                          <Power className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {student.status === "active"
                              ? "নিষ্ক্রিয় করুন"
                              : "সক্রিয় করুন"}
                          </span>
                        </Button>
                      </form>

                      <form
                        action={softDeleteStudentAction}
                        className="ml-auto"
                      >
                        <input
                          type="hidden"
                          name="studentId"
                          value={student.id}
                        />
                        <ConfirmSubmitButton
                          confirmMessage={`আপনি কি নিশ্চিতভাবে "${student.fullName}"-কে তালিকা থেকে সরাতে চান?`}
                          variant="ghost"
                          size="sm"
                          className="text-status-absent-fg hover:bg-status-absent-bg"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          <span>সরান</span>
                        </ConfirmSubmitButton>
                      </form>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
