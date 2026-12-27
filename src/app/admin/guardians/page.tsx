import { HeartHandshake, X } from "lucide-react";
import { unlinkGuardianAction } from "@/actions/admin";
import {
  CreateGuardianForm,
  LinkExistingGuardianForm,
} from "@/components/admin/guardian-forms";
import { ResetPasswordPanel } from "@/components/admin/reset-password-panel";
import { ConfirmSubmitButton } from "@/components/design-system/confirm-submit-button";
import { EmptyState } from "@/components/design-system/empty-state";
import { AppShell } from "@/components/layout/app-shell";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireRole } from "@/lib/auth/guards";
import { toBanglaDigits } from "@/lib/bangla";
import { formatLocalBangladeshPhone } from "@/lib/phone";
import {
  listGuardiansWithChildren,
  listStudentsWithGuardians,
} from "@/services/admin";

export default async function AdminGuardiansPage() {
  const { user, membership } = await requireRole(["admin"]);
  const [guardians, students] = await Promise.all([
    listGuardiansWithChildren(membership.centerId),
    listStudentsWithGuardians(membership.centerId),
  ]);

  const studentOptions = students.map((s) => ({
    id: s.id,
    fullName: s.fullName,
    rollNumber: s.rollNumber,
    className: s.className,
    batchId: s.batchId,
    batchName: s.batchName,
    hasGuardian: s.guardians.length > 0,
  }));

  const guardianOptions = guardians.map((g) => ({
    id: g.id,
    fullName: g.fullName,
    phone: g.phone ? formatLocalBangladeshPhone(g.phone) : null,
  }));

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
            অভিভাবক ব্যবস্থাপনা
          </h1>
          <p className="text-sm text-muted-foreground">
            একই অভিভাবকের অধীনে একাধিক সন্তান এবং এক সন্তানের জন্য একাধিক
            অভিভাবক যুক্ত করা যাবে।
          </p>
        </div>

        {/* Create New Guardian */}
        <Card>
          <CardHeader>
            <CardTitle>নতুন অভিভাবক অ্যাকাউন্ট তৈরি করুন</CardTitle>
            <CardDescription>
              তৈরি করার সাথে সাথেই লগইন তথ্য কপি করে অভিভাবকের হোয়াটসঅ্যাপে
              পাঠাতে পারবেন।
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateGuardianForm students={studentOptions} />
          </CardContent>
        </Card>

        {/* Link Existing Guardian to Another Child */}
        {guardians.length > 0 && students.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>বিদ্যমান অভিভাবকের সাথে আরেকজন সন্তান যুক্ত করুন</CardTitle>
              <CardDescription>
                কোনো অভিভাবকের দুই বা ততোধিক সন্তান থাকলে নতুন অ্যাকাউন্ট না খুলে
                এখান থেকে যুক্ত করুন।
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LinkExistingGuardianForm
                guardians={guardianOptions}
                students={studentOptions}
              />
            </CardContent>
          </Card>
        ) : null}

        {/* Guardian List */}
        <section aria-label="অভিভাবকদের তালিকা" className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            নিবন্ধিত অভিভাবক ({toBanglaDigits(guardians.length)} জন)
          </h2>

          {guardians.length === 0 ? (
            <EmptyState
              icon={HeartHandshake}
              title="এখনো কোনো অভিভাবক যুক্ত করা হয়নি"
              description="উপরের ফর্ম থেকে অভিভাবক অ্যাকাউন্ট তৈরি করে শিক্ষার্থীর সাথে যুক্ত করুন।"
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {guardians.map((guardian) => (
                <Card key={guardian.id}>
                  <CardHeader className="pb-3">
                    <CardTitle>{guardian.fullName}</CardTitle>
                    <CardDescription>
                      {guardian.phone
                        ? formatLocalBangladeshPhone(guardian.phone)
                        : ""}
                      {guardian.email ? ` • ${guardian.email}` : ""}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      যুক্ত শিক্ষার্থী:
                    </p>
                    {guardian.children.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        কোনো শিক্ষার্থী যুক্ত নেই
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {guardian.children.map((child) => (
                          <form
                            key={child.linkId}
                            action={unlinkGuardianAction}
                            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-sm font-semibold"
                          >
                            <input
                              type="hidden"
                              name="linkId"
                              value={child.linkId}
                            />
                            <span>
                              {child.studentName} (রোল{" "}
                              {toBanglaDigits(child.rollNumber)} •{" "}
                              {child.relationship})
                            </span>
                            <ConfirmSubmitButton
                              confirmMessage={`"${child.studentName}"-কে এই অভিভাবকের অ্যাকাউন্ট থেকে বিচ্ছিন্ন করতে চান?`}
                              variant="ghost"
                              size="sm"
                              aria-label={`${child.studentName} বিচ্ছিন্ন করুন`}
                              className="h-6 w-6 min-h-0 rounded-full p-0 text-muted-foreground hover:bg-status-absent-bg hover:text-status-absent-fg"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </ConfirmSubmitButton>
                          </form>
                        ))}
                      </div>
                    )}

                    <div className="border-t border-border pt-3">
                      <ResetPasswordPanel
                        profileId={guardian.profileId}
                        role="guardian"
                      />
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
