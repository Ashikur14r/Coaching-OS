import Link from "next/link";
import { Award, Eye, EyeOff, MessageSquare, Trash2, Users } from "lucide-react";
import {
  softDeleteExaminationAction,
  toggleExamPublishAction,
} from "@/actions/exams";
import {
  AddSubjectForm,
  CreateExamForm,
  TeacherCommentForm,
} from "@/components/exams/exam-forms";
import { MarkEntrySheet } from "@/components/exams/mark-entry-sheet";
import { EmptyState } from "@/components/design-system/empty-state";
import { StatusBadge } from "@/components/design-system/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDhakaTodayIso } from "@/lib/attendance/rules";
import { toBanglaDigits } from "@/lib/bangla";
import { formatCleanMarks } from "@/lib/exams/scoring";
import { cn } from "@/lib/utils";
import type { ExamDetailData, ExamListItem } from "@/services/exams";

interface ExamsWorkspaceProps {
  role: "admin" | "teacher";
  basePath: "/admin/exams" | "/teacher/exams";
  classes: Array<{ id: string; name: string }>;
  batches: Array<{ id: string; classId: string; className: string; name: string }>;
  exams: ExamListItem[];
  selectedExamDetail: ExamDetailData | null;
  selectedSubjectId: string;
  feedbackStudents: Array<{
    id: string;
    fullName: string;
    rollNumber: string;
    batchName: string;
  }>;
  recentComments: Array<{
    id: string;
    studentName: string;
    rollNumber: string;
    examTitle: string | null;
    teacherName: string;
    comment: string;
    isVisibleToGuardian: boolean;
    createdAt: Date;
  }>;
}

export function ExamsWorkspace({
  role,
  basePath,
  classes,
  batches,
  exams,
  selectedExamDetail,
  selectedSubjectId,
  feedbackStudents,
  recentComments,
}: ExamsWorkspaceProps) {
  const todayIso = getDhakaTodayIso();
  const activeSubject =
    selectedExamDetail?.subjects.find(
      (s) => s.examSubjectId === selectedSubjectId,
    ) ??
    selectedExamDetail?.subjects[0] ??
    null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">
          পরীক্ষা, নম্বর ও শিক্ষকের মন্তব্য
        </h1>
        <p className="text-sm text-muted-foreground">
          পরীক্ষা তৈরি করুন, বিষয়ভিত্তিক নম্বর দিন এবং ফলাফল প্রকাশ করুন।
          প্রকাশ না করা পর্যন্ত অভিভাবকরা ফলাফল দেখতে পারবেন না।
        </p>
      </div>

      {/* 1. Create Examination */}
      <Card>
        <CardHeader>
          <CardTitle>নতুন পরীক্ষা তৈরি করুন</CardTitle>
          <CardDescription>
            পরীক্ষা শুরুতে খসড়া অবস্থায় থাকবে। সব নম্বর দেওয়া শেষ হলে প্রকাশ করুন।
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateExamForm
            role={role}
            classes={classes}
            batches={batches}
            todayIso={todayIso}
          />
        </CardContent>
      </Card>

      {/* 2. Examination List */}
      <section aria-label="পরীক্ষার তালিকা" className="space-y-3">
        <h2 className="text-lg font-bold text-foreground">
          পরীক্ষার তালিকা ({toBanglaDigits(exams.length)}টি)
        </h2>

        {exams.length === 0 ? (
          <EmptyState
            icon={Award}
            title="এখনো কোনো পরীক্ষা তৈরি করা হয়নি"
            description="উপরের ফর্ম থেকে প্রথম পরীক্ষা তৈরি করুন।"
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {exams.map((exam) => {
              const isSelected = selectedExamDetail?.exam.id === exam.id;
              return (
                <Card
                  key={exam.id}
                  className={cn(
                    "transition-all",
                    isSelected ? "border-2 border-primary shadow-sm" : "",
                  )}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <CardTitle className="truncate">{exam.title}</CardTitle>
                        <CardDescription className="mt-1">
                          {exam.className}
                          {exam.batchName ? ` • ${exam.batchName}` : " • সব ব্যাচ"}{" "}
                          • {exam.examDate}
                        </CardDescription>
                      </div>
                      <StatusBadge status={exam.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-wrap items-center gap-2">
                    <Button
                      asChild
                      size="sm"
                      variant={isSelected ? "default" : "outline"}
                    >
                      <Link href={`${basePath}?exam=${exam.id}`}>
                        {isSelected ? "নির্বাচিত ✓" : "বিষয় ও নম্বর দিন"}
                      </Link>
                    </Button>

                    {exam.status === "draft" && exam.subjectCount === 0 ? (
                      <span className="rounded-lg bg-status-pending-bg px-2.5 py-1.5 text-xs font-semibold text-status-pending-fg">
                        প্রকাশের আগে বিষয় যুক্ত করুন
                      </span>
                    ) : (
                      <form action={toggleExamPublishAction}>
                        <input
                          type="hidden"
                          name="examinationId"
                          value={exam.id}
                        />
                        <input
                          type="hidden"
                          name="nextStatus"
                          value={
                            exam.status === "published" ? "draft" : "published"
                          }
                        />
                        <Button type="submit" size="sm" variant="secondary">
                          {exam.status === "published" ? (
                            <>
                              <EyeOff className="h-4 w-4" aria-hidden="true" />
                              <span>খসড়ায় নিন</span>
                            </>
                          ) : (
                            <>
                              <Eye className="h-4 w-4" aria-hidden="true" />
                              <span>ফলাফল প্রকাশ করুন</span>
                            </>
                          )}
                        </Button>
                      </form>
                    )}

                    {role === "admin" ? (
                      <form
                        action={softDeleteExaminationAction}
                        className="ml-auto"
                      >
                        <input
                          type="hidden"
                          name="examinationId"
                          value={exam.id}
                        />
                        <Button
                          type="submit"
                          size="sm"
                          variant="ghost"
                          className="text-status-absent-fg hover:bg-status-absent-bg"
                          aria-label={`${exam.title} মুছুন`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </form>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Selected Exam Subjects & Mark Entry */}
      {selectedExamDetail ? (
        <Card className="border-primary/30">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-xl">
                  {selectedExamDetail.exam.title} — বিষয় ও নম্বর এন্ট্রি
                </CardTitle>
                <CardDescription>
                  {selectedExamDetail.exam.className}
                  {selectedExamDetail.exam.batchName
                    ? ` • ${selectedExamDetail.exam.batchName}`
                    : " • সব ব্যাচ"}
                </CardDescription>
              </div>
              <StatusBadge status={selectedExamDetail.exam.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <AddSubjectForm examinationId={selectedExamDetail.exam.id} />

            {selectedExamDetail.subjects.length === 0 ? (
              <EmptyState
                icon={Award}
                title="এই পরীক্ষায় এখনো কোনো বিষয় যুক্ত হয়নি"
                description="উপরের ফর্ম থেকে বিষয় (যেমন: গণিত, ইংরেজি) ও পূর্ণমান যুক্ত করুন।"
              />
            ) : (
              <div className="space-y-4">
                {/* Subject Tabs */}
                <div className="flex flex-wrap gap-2">
                  {selectedExamDetail.subjects.map((sub) => {
                    const isCurrent =
                      activeSubject?.examSubjectId === sub.examSubjectId;
                    return (
                      <Link
                        key={sub.examSubjectId}
                        href={`${basePath}?exam=${selectedExamDetail.exam.id}&subject=${sub.examSubjectId}`}
                        className={cn(
                          "rounded-full border px-4 py-2 text-sm font-bold transition-colors",
                          isCurrent
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground hover:bg-secondary",
                        )}
                      >
                        {sub.subjectName} ({toBanglaDigits(sub.maxMarks)})
                      </Link>
                    );
                  })}
                </div>

                {/* Mark Entry Sheet */}
                {selectedExamDetail.students.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="এই শ্রেণি/ব্যাচে কোনো সক্রিয় শিক্ষার্থী নেই"
                    description="শিক্ষার্থী যুক্ত হলে এখানে নম্বর দেওয়ার তালিকা দেখা যাবে।"
                  />
                ) : activeSubject ? (
                  <MarkEntrySheet
                    key={activeSubject.examSubjectId}
                    examinationId={selectedExamDetail.exam.id}
                    examSubjectId={activeSubject.examSubjectId}
                    subjectName={activeSubject.subjectName}
                    maxMarks={activeSubject.maxMarks}
                    passMarks={activeSubject.passMarks}
                    students={selectedExamDetail.students.map((st) => {
                      const saved =
                        selectedExamDetail.resultsBySubjectAndStudent[
                          `${activeSubject.examSubjectId}:${st.studentId}`
                        ];
                      return {
                        studentId: st.studentId,
                        fullName: st.fullName,
                        rollNumber: st.rollNumber,
                        initialMarks:
                          saved && saved.obtainedMarks !== null
                            ? formatCleanMarks(saved.obtainedMarks)
                            : "",
                        initialAbsent: saved?.isAbsent ?? false,
                      };
                    })}
                  />
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>
      ) : null}

      {/* 4. Teacher Feedback Comments */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-primary">
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
            <CardTitle>শিক্ষকের ব্যক্তিগত মন্তব্য</CardTitle>
          </div>
          <CardDescription>
            শিক্ষার্থীর পড়াশোনা ও আচরণ সম্পর্কে সহজ বাংলায় মন্তব্য লিখুন, যা
            অভিভাবক সরাসরি দেখতে পারবেন।
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <TeacherCommentForm
            students={feedbackStudents}
            exams={exams.map((e) => ({ id: e.id, title: e.title }))}
          />

          {recentComments.length > 0 ? (
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-muted-foreground">
                সাম্প্রতিক মন্তব্যসমূহ
              </h3>
              {recentComments.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-border bg-secondary/35 p-3.5 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-foreground">
                      {item.studentName} (রোল {toBanglaDigits(item.rollNumber)})
                      {item.examTitle ? ` • ${item.examTitle}` : ""}
                    </p>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {item.teacherName} •{" "}
                      {item.isVisibleToGuardian
                        ? "অভিভাবক দেখবেন"
                        : "অভ্যন্তরীণ"}
                    </span>
                  </div>
                  <p className="text-sm text-foreground/90 leading-relaxed">
                    {item.comment}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
