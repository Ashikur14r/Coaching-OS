"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Award,
  Eye,
  EyeOff,
  MessageSquare,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  softDeleteExaminationAction,
  toggleExamPublishAction,
} from "@/actions/exams";
import { EmptyState } from "@/components/design-system/empty-state";
import { StatusBadge } from "@/components/design-system/status-badge";
import {
  AddSubjectForm,
  CreateExamForm,
  TeacherCommentForm,
} from "@/components/exams/exam-forms";
import { MarkEntrySheet } from "@/components/exams/mark-entry-sheet";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatBanglaIsoDate, toBanglaDigits } from "@/lib/bangla";
import { formatCleanMarks } from "@/lib/exams/scoring";
import { cn } from "@/lib/utils";
import type { ExamDetailData, ExamListItem } from "@/services/exams";

interface ExamsWorkspaceClientProps {
  role: "admin" | "teacher";
  basePath: "/admin/exams" | "/teacher/exams";
  todayIso: string;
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
    createdAtIso: string;
  }>;
}

/**
 * Minimalist, clutter-free Exams & Comments workspace:
 * - Clean 2-tab switcher (`পরীক্ষা ও নম্বর` | `মন্তব্য`) — instant client switch.
 * - Create Exam & Add Subject forms stay tucked behind `+ নতুন পরীক্ষা` / `+ বিষয়` buttons
 *   (auto-opened only when empty) so the main screen stays focused on fast mark entry.
 */
export function ExamsWorkspaceClient({
  role,
  basePath,
  todayIso,
  classes,
  batches,
  exams,
  selectedExamDetail,
  selectedSubjectId,
  feedbackStudents,
  recentComments,
}: ExamsWorkspaceClientProps) {
  const [activeTab, setActiveTab] = useState<"marks" | "comments">("marks");
  const [showNewExam, setShowNewExam] = useState(exams.length === 0);
  const [showAddSubject, setShowAddSubject] = useState(
    Boolean(selectedExamDetail && selectedExamDetail.subjects.length === 0),
  );

  const activeSubject =
    selectedExamDetail?.subjects.find(
      (s) => s.examSubjectId === selectedSubjectId,
    ) ??
    selectedExamDetail?.subjects[0] ??
    null;

  return (
    <div className="space-y-5">
      {/* Compact Header + 2-Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-foreground">পরীক্ষার ফল</h1>

        <div
          role="tablist"
          aria-label="পরীক্ষা ও মন্তব্য"
          className="inline-flex rounded-xl bg-secondary p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "marks"}
            onClick={() => setActiveTab("marks")}
            className={cn(
              "inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3.5 text-sm font-bold transition-colors",
              activeTab === "marks"
                ? "bg-card text-primary shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            <span>পরীক্ষা ও নম্বর</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "comments"}
            onClick={() => setActiveTab("comments")}
            className={cn(
              "inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3.5 text-sm font-bold transition-colors",
              activeTab === "comments"
                ? "bg-card text-primary shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>মন্তব্য</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
       * TAB 1: EXAMS & MARK ENTRY (Minimalist)
       * =================================================================== */}
      {activeTab === "marks" ? (
        <div className="space-y-4">
          {/* Exam Picker Strip + "+ নতুন পরীক্ষা" Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            {exams.map((exam) => {
              const isSelected = selectedExamDetail?.exam.id === exam.id;
              return (
                <Link
                  key={exam.id}
                  href={`${basePath}?exam=${exam.id}`}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-xl border-2 px-3.5 py-1.5 text-sm font-bold transition-colors",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border bg-card text-foreground hover:border-primary/40",
                  )}
                >
                  <span>{exam.title}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px]",
                      isSelected
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : exam.status === "published"
                          ? "bg-status-present-bg text-status-present-fg"
                          : "bg-status-pending-bg text-status-pending-fg",
                    )}
                  >
                    {exam.status === "published" ? "প্রকাশিত" : "খসড়া"}
                  </span>
                </Link>
              );
            })}

            <Button
              type="button"
              size="sm"
              variant={showNewExam ? "secondary" : "outline"}
              onClick={() => setShowNewExam((prev) => !prev)}
            >
              {showNewExam ? (
                <>
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>বন্ধ করুন</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>নতুন পরীক্ষা</span>
                </>
              )}
            </Button>
          </div>

          {/* Collapsible Create Exam Form */}
          {showNewExam ? (
            <Card className="border-primary/30">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">নতুন পরীক্ষা তৈরি করুন</CardTitle>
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
          ) : null}

          {/* Selected Exam Focused Card */}
          {!selectedExamDetail ? (
            <EmptyState
              icon={Award}
              title="এখনো কোনো পরীক্ষা নেই"
              description="উপরে '+ নতুন পরীক্ষা' বাটনে চাপ দিয়ে প্রথম পরীক্ষা তৈরি করুন।"
            />
          ) : (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-lg sm:text-xl">
                        {selectedExamDetail.exam.title}
                      </CardTitle>
                      <StatusBadge status={selectedExamDetail.exam.status} />
                    </div>
                    <CardDescription className="mt-1">
                      {selectedExamDetail.exam.className}
                      {selectedExamDetail.exam.batchName
                        ? ` • ${selectedExamDetail.exam.batchName}`
                        : " • সব ব্যাচ"}{" "}
                      • {formatBanglaIsoDate(selectedExamDetail.exam.examDate)}
                    </CardDescription>
                  </div>

                  {/* Publish / Delete Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedExamDetail.exam.status === "draft" &&
                    selectedExamDetail.subjects.length === 0 ? (
                      <span className="rounded-lg bg-status-pending-bg px-2.5 py-1.5 text-xs font-semibold text-status-pending-fg">
                        প্রকাশের আগে বিষয় যোগ করুন
                      </span>
                    ) : (
                      <form action={toggleExamPublishAction}>
                        <input
                          type="hidden"
                          name="examinationId"
                          value={selectedExamDetail.exam.id}
                        />
                        <input
                          type="hidden"
                          name="nextStatus"
                          value={
                            selectedExamDetail.exam.status === "published"
                              ? "draft"
                              : "published"
                          }
                        />
                        <Button
                          type="submit"
                          size="sm"
                          variant={
                            selectedExamDetail.exam.status === "published"
                              ? "outline"
                              : "default"
                          }
                        >
                          {selectedExamDetail.exam.status === "published" ? (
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
                      <form action={softDeleteExaminationAction}>
                        <input
                          type="hidden"
                          name="examinationId"
                          value={selectedExamDetail.exam.id}
                        />
                        <Button
                          type="submit"
                          size="sm"
                          variant="ghost"
                          className="text-status-absent-fg hover:bg-status-absent-bg"
                          aria-label={`${selectedExamDetail.exam.title} মুছুন`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </form>
                    ) : null}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Subject Pills + "+ বিষয়" Toggle */}
                <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                  {selectedExamDetail.subjects.map((sub) => {
                    const isCurrent =
                      activeSubject?.examSubjectId === sub.examSubjectId;
                    return (
                      <Link
                        key={sub.examSubjectId}
                        href={`${basePath}?exam=${selectedExamDetail.exam.id}&subject=${sub.examSubjectId}`}
                        className={cn(
                          "rounded-full border px-3.5 py-1.5 text-sm font-bold transition-colors",
                          isCurrent
                            ? "border-primary bg-accent text-primary"
                            : "border-border bg-card text-foreground hover:bg-secondary",
                        )}
                      >
                        {sub.subjectName} ({toBanglaDigits(sub.maxMarks)})
                      </Link>
                    );
                  })}

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setShowAddSubject((prev) => !prev)}
                  >
                    {showAddSubject ? (
                      <>
                        <X className="h-4 w-4" aria-hidden="true" />
                        <span>বন্ধ</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>বিষয় যোগ করুন</span>
                      </>
                    )}
                  </Button>
                </div>

                {/* Collapsible Add Subject Form */}
                {showAddSubject ? (
                  <div className="rounded-2xl border border-border bg-secondary/35 p-4">
                    <AddSubjectForm examinationId={selectedExamDetail.exam.id} />
                  </div>
                ) : null}

                {/* Direct Mark Entry Sheet */}
                {selectedExamDetail.subjects.length === 0 ? (
                  <p className="rounded-xl bg-secondary/40 px-4 py-6 text-center text-sm text-muted-foreground">
                    নম্বর দেওয়ার জন্য আগে একটি বিষয় (যেমন: গণিত) যোগ করুন।
                  </p>
                ) : selectedExamDetail.students.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="এই ব্যাচে কোনো সক্রিয় শিক্ষার্থী নেই"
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
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        /* ===================================================================
         * TAB 2: TEACHER COMMENTS (Clean & Separate)
         * ================================================================= */
        <Card>
          <CardHeader>
            <CardTitle>শিক্ষকের ব্যক্তিগত মন্তব্য</CardTitle>
            <CardDescription>
              শিক্ষার্থীর পড়াশোনা সম্পর্কে সহজ বাংলায় মন্তব্য লিখুন, যা অভিভাবক
              সরাসরি দেখতে পারবেন।
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <TeacherCommentForm
              students={feedbackStudents}
              exams={exams.map((e) => ({ id: e.id, title: e.title }))}
            />

            {recentComments.length > 0 ? (
              <div className="space-y-2.5 border-t border-border pt-4">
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
                        {item.studentName} (রোল{" "}
                        {toBanglaDigits(item.rollNumber)})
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
      )}
    </div>
  );
}
