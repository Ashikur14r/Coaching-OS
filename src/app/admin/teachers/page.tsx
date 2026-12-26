import { UserCheck, Plus, X, Power } from "lucide-react";
import {
  assignTeacherBatchAction,
  toggleTeacherStatusAction,
  unassignTeacherBatchAction,
} from "@/actions/admin";
import { ResetPasswordPanel } from "@/components/admin/reset-password-panel";
import { CreateTeacherForm } from "@/components/admin/teacher-form";
import { toBanglaDigits } from "@/lib/bangla";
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
import { requireRole } from "@/lib/auth/guards";
import { formatLocalBangladeshPhone } from "@/lib/phone";
import { listClassesAndBatches, listTeachersWithBatches } from "@/services/admin";

export default async function AdminTeachersPage() {
  const { user, membership } = await requireRole(["admin"]);
  const [teachers, { batches }] = await Promise.all([
    listTeachersWithBatches(membership.centerId),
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
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">
            শিক্ষক ব্যবস্থাপনা
          </h1>
          <p className="text-sm text-muted-foreground">
            শিক্ষক অ্যাকাউন্ট তৈরি করুন, লগইন তথ্য কপি করে পাঠান এবং ব্যাচ
            নির্ধারণ করুন।
          </p>
        </div>

        {/* Create Teacher */}
        <Card>
          <CardHeader>
            <CardTitle>নতুন শিক্ষক যুক্ত করুন</CardTitle>
            <CardDescription>
              অ্যাকাউন্ট তৈরি হলে এক ক্লিকে হোয়াটসঅ্যাপ/এসএমএস-এ পাঠানোর জন্য
              লগইন তথ্য কপি করতে পারবেন।
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateTeacherForm />
          </CardContent>
        </Card>

        {/* Teacher List & Batch Assignments */}
        <section aria-label="শিক্ষকদের তালিকা" className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            নিবন্ধিত শিক্ষক ({toBanglaDigits(teachers.length)} জন)
          </h2>

          {teachers.length === 0 ? (
            <EmptyState
              icon={UserCheck}
              title="এখনো কোনো শিক্ষক যুক্ত করা হয়নি"
              description="উপরের ফর্ম থেকে প্রথম শিক্ষক অ্যাকাউন্ট তৈরি করুন।"
            />
          ) : (
            <div className="space-y-4">
              {teachers.map((teacher) => {
                const assignedIds = new Set(
                  teacher.assignedBatches.map((b) => b.batchId),
                );
                const unassignedBatches = batches.filter(
                  (b) => !assignedIds.has(b.id),
                );

                return (
                  <Card key={teacher.memberId}>
                    <CardHeader className="pb-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <CardTitle>{teacher.fullName}</CardTitle>
                            <StatusBadge
                              status={teacher.isActive ? "active" : "inactive"}
                            />
                          </div>
                          <CardDescription className="mt-1">
                            {teacher.phone
                              ? formatLocalBangladeshPhone(teacher.phone)
                              : ""}
                            {teacher.email ? ` • ${teacher.email}` : ""}
                          </CardDescription>
                        </div>

                        <form action={toggleTeacherStatusAction}>
                          <input
                            type="hidden"
                            name="memberId"
                            value={teacher.memberId}
                          />
                          <input
                            type="hidden"
                            name="nextActive"
                            value={String(!teacher.isActive)}
                          />
                          <Button type="submit" variant="outline" size="sm">
                            <Power className="h-4 w-4" aria-hidden="true" />
                            <span>
                              {teacher.isActive
                                ? "নিষ্ক্রিয় করুন"
                                : "সক্রিয় করুন"}
                            </span>
                          </Button>
                        </form>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-3">
                      {/* Assigned Batches */}
                      <div className="space-y-2">
                        <p className="text-sm font-semibold text-muted-foreground">
                          নির্ধারিত ব্যাচ:
                        </p>
                        {teacher.assignedBatches.length === 0 ? (
                          <p className="text-sm text-muted-foreground">
                            কোনো ব্যাচ নির্ধারিত নেই
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {teacher.assignedBatches.map((ab) => (
                              <form
                                key={ab.assignmentId}
                                action={unassignTeacherBatchAction}
                                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-sm font-semibold"
                              >
                                <input
                                  type="hidden"
                                  name="assignmentId"
                                  value={ab.assignmentId}
                                />
                                <span>
                                  {ab.className} — {ab.batchName}
                                </span>
                                <button
                                  type="submit"
                                  aria-label={`${ab.batchName} সরান`}
                                  className="rounded-full p-0.5 text-muted-foreground hover:bg-status-absent-bg hover:text-status-absent-fg"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </form>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Assign New Batch */}
                      {unassignedBatches.length > 0 ? (
                        <form
                          action={assignTeacherBatchAction}
                          className="flex flex-col gap-2 sm:flex-row sm:items-center"
                        >
                          <input
                            type="hidden"
                            name="teacherProfileId"
                            value={teacher.profileId}
                          />
                          <select
                            name="batchId"
                            required
                            className="flex min-h-11 flex-1 rounded-xl border-2 border-input bg-card px-3 text-sm font-medium text-foreground focus-visible:border-primary focus-visible:outline-none"
                          >
                            <option value="">-- নতুন ব্যাচ নির্ধারণ করুন --</option>
                            {unassignedBatches.map((batch) => (
                              <option key={batch.id} value={batch.id}>
                                {batch.className} — {batch.name}
                              </option>
                            ))}
                          </select>
                          <Button type="submit" size="sm" variant="secondary">
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>ব্যাচ যুক্ত করুন</span>
                          </Button>
                        </form>
                      ) : null}

                      <div className="border-t border-border pt-3">
                        <ResetPasswordPanel
                          profileId={teacher.profileId}
                          role="teacher"
                        />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
