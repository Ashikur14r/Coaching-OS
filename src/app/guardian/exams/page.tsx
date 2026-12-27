import { Award, MessageSquare, Users } from "lucide-react";
import { EmptyState } from "@/components/design-system/empty-state";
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
import { requireRole } from "@/lib/auth/guards";
import {
  formatBanglaDate,
  formatBanglaIsoDate,
  toBanglaDigits,
} from "@/lib/bangla";
import { evaluateMarkOutcome, formatCleanMarks } from "@/lib/exams/scoring";
import { describeExamPerformanceInBangla } from "@/lib/guardian/progress";
import {
  getChildPublishedExams,
  getChildTeacherComments,
  listGuardianLinkedChildren,
  selectAuthorizedChild,
} from "@/services/guardian";

interface GuardianExamsProps {
  searchParams: Promise<{ student?: string }>;
}

export default async function GuardianExamsPage({
  searchParams,
}: GuardianExamsProps) {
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
        <EmptyState
          icon={Users}
          title="কোনো শিক্ষার্থী যুক্ত নেই"
          description="কোচিং সেন্টারের পরিচালকের সাথে যোগাযোগ করুন।"
        />
      </AppShell>
    );
  }

  const [exams, comments] = await Promise.all([
    getChildPublishedExams(membership.centerId, child.studentId),
    getChildTeacherComments(membership.centerId, child.studentId, 20),
  ]);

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
          basePath="/guardian/exams"
          linkedChildren={linkedChildren}
          selectedStudentId={child.studentId}
        />

        <div>
          <h1 className="text-2xl font-extrabold text-foreground">
            পরীক্ষার ফল ও শিক্ষকের মন্তব্য
          </h1>
          <p className="text-sm text-muted-foreground">
            শুধুমাত্র কোচিং থেকে প্রকাশিত পরীক্ষার ফলাফল এখানে দেখানো হয়।
          </p>
        </div>

        {/* Published Exams */}
        {exams.length === 0 ? (
          <EmptyState
            icon={Award}
            title="এখনো কোনো পরীক্ষার ফল প্রকাশিত হয়নি"
            description="কোচিং সেন্টার থেকে পরীক্ষার ফলাফল প্রকাশ করলে এখানে বিষয়ভিত্তিক নম্বর দেখতে পারবেন।"
          />
        ) : (
          <div className="space-y-4">
            {exams.map((exam) => (
              <Card key={exam.examinationId}>
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <CardTitle>{exam.title}</CardTitle>
                      <CardDescription className="mt-1">
                        তারিখ: {formatBanglaIsoDate(exam.examDate)}
                      </CardDescription>
                    </div>
                    <StatusBadge status="published" />
                  </div>
                  <p className="pt-1 text-sm font-semibold text-foreground/85">
                    {describeExamPerformanceInBangla(
                      exam.totalObtained,
                      exam.totalMax,
                    )}
                  </p>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {exam.subjects.map((sub) => {
                    const outcome = evaluateMarkOutcome(
                      sub.obtainedMarks,
                      sub.isAbsent,
                      sub.passMarks,
                    );
                    return (
                      <div
                        key={sub.subjectName}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-secondary/35 px-4 py-3"
                      >
                        <div>
                          <p className="font-bold text-foreground">
                            {sub.subjectName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            পূর্ণমান: {toBanglaDigits(sub.maxMarks)}
                            {sub.passMarks !== null
                              ? ` • পাশ: ${toBanglaDigits(sub.passMarks)}`
                              : ""}
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                          {!sub.isAbsent ? (
                            <span className="text-lg font-extrabold text-foreground">
                              {toBanglaDigits(formatCleanMarks(sub.obtainedMarks))}{" "}
                              / {toBanglaDigits(sub.maxMarks)}
                            </span>
                          ) : null}
                          {outcome === "absent" ? (
                            <StatusBadge status="absent" />
                          ) : sub.passMarks !== null && outcome === "failed" ? (
                            <StatusBadge
                              status="pending"
                              labelOverride="আরও চর্চা প্রয়োজন"
                            />
                          ) : sub.passMarks !== null && outcome === "passed" ? (
                            <StatusBadge status="present" labelOverride="উত্তীর্ণ" />
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Teacher Comments */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-primary">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
              <CardTitle>শিক্ষকের মন্তব্য ও পরামর্শ</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {comments.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                এখনো কোনো শিক্ষকের মন্তব্য যুক্ত হয়নি।
              </p>
            ) : (
              <div className="space-y-3">
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-border bg-secondary/30 p-4 space-y-1"
                  >
                    <p className="text-sm sm:text-base text-foreground leading-relaxed">
                      {c.comment}
                    </p>
                    <p className="text-xs font-semibold text-muted-foreground">
                      — {c.teacherName}
                      {c.examTitle ? ` • ${c.examTitle}` : ""} •{" "}
                      {formatBanglaDate(c.createdAt)}
                    </p>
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
