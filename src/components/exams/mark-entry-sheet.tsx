"use client";

import { useActionState, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Save, Search, XCircle } from "lucide-react";
import { saveExamMarksAction, type ExamActionState } from "@/actions/exams";
import { SubmitButton } from "@/components/design-system/submit-button";
import { Input } from "@/components/ui/input";
import { toBanglaDigits, toEnglishDigits } from "@/lib/bangla";
import {
  evaluateMarkOutcome,
  formatCleanMarks,
  parseAndValidateMark,
} from "@/lib/exams/scoring";
import { cn } from "@/lib/utils";
import { useUnsavedChanges } from "@/lib/use-unsaved-changes";

const INITIAL: ExamActionState = {};

interface StudentMarkRow {
  studentId: string;
  fullName: string;
  rollNumber: string;
  batchName?: string;
  initialMarks: string;
  initialAbsent: boolean;
}

interface MarkEntrySheetProps {
  examinationId: string;
  examSubjectId: string;
  subjectName: string;
  maxMarks: number;
  passMarks: number | null;
  showBatchName?: boolean;
  students: StudentMarkRow[];
}

export function MarkEntrySheet({
  examinationId,
  examSubjectId,
  subjectName,
  maxMarks,
  passMarks,
  showBatchName = false,
  students,
}: MarkEntrySheetProps) {
  const [rows, setRows] = useState<
    Record<string, { rawMarks: string; isAbsent: boolean }>
  >(() => {
    const map: Record<string, { rawMarks: string; isAbsent: boolean }> = {};
    for (const st of students) {
      map[st.studentId] = {
        rawMarks: st.initialMarks,
        isAbsent: st.initialAbsent,
      };
    }
    return map;
  });
  const [searchQuery, setSearchQuery] = useState("");

  const [state, action, isPending] = useActionState(
    saveExamMarksAction,
    INITIAL,
  );

  const entriesPayload = useMemo(
    () =>
      students.map((st) => ({
        studentId: st.studentId,
        rawMarks: rows[st.studentId]?.rawMarks ?? "",
        isAbsent: rows[st.studentId]?.isAbsent ?? false,
      })),
    [students, rows],
  );
  const { dirty, markSubmitting } = useUnsavedChanges(
    JSON.stringify(entriesPayload),
    state,
  );

  // Per-student real-time validation so teachers immediately see WHICH student has an invalid mark
  const validationErrors = useMemo(() => {
    const errors: Record<string, string> = {};
    for (const st of students) {
      const current = rows[st.studentId] ?? { rawMarks: "", isAbsent: false };
      const check = parseAndValidateMark(
        current.rawMarks,
        current.isAbsent,
        maxMarks,
      );
      if (!check.valid && check.error) {
        errors[st.studentId] = check.error;
      }
    }
    return errors;
  }, [students, rows, maxMarks]);

  const invalidStudents = useMemo(
    () => students.filter((st) => Boolean(validationErrors[st.studentId])),
    [students, validationErrors],
  );

  const filteredStudents = useMemo(() => {
    const q = toEnglishDigits(searchQuery.trim()).toLowerCase();
    if (!q) return students;
    return students.filter(
      (st) =>
        st.fullName.toLowerCase().includes(q) ||
        toEnglishDigits(st.rollNumber).toLowerCase().includes(q),
    );
  }, [students, searchQuery]);

  function updateMarks(studentId: string, rawMarks: string) {
    setRows((prev) => ({
      ...prev,
      [studentId]: { rawMarks, isAbsent: false },
    }));
  }

  function toggleAbsent(studentId: string) {
    setRows((prev) => {
      const current = prev[studentId] ?? { rawMarks: "", isAbsent: false };
      return {
        ...prev,
        [studentId]: {
          rawMarks: current.isAbsent ? current.rawMarks : "",
          isAbsent: !current.isAbsent,
        },
      };
    });
  }

  return (
    <form action={action} onSubmit={markSubmitting} className="space-y-4">
      {dirty ? (
        <p className="text-sm font-semibold text-status-pending-fg" role="status">
          নম্বরের পরিবর্তন এখনো সংরক্ষণ করা হয়নি।
        </p>
      ) : null}
      <input type="hidden" name="examinationId" value={examinationId} />
      <input type="hidden" name="examSubjectId" value={examSubjectId} />
      <input
        type="hidden"
        name="entries"
        value={JSON.stringify(entriesPayload)}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-accent/50 px-4 py-2.5 text-sm font-semibold text-accent-foreground">
        <span>
          বিষয়: <strong>{subjectName}</strong> • পূর্ণমান:{" "}
          <strong>{toBanglaDigits(maxMarks)}</strong>
          {passMarks !== null ? ` • পাশ: ${toBanglaDigits(passMarks)}` : ""}
        </span>
        <span>বাংলা বা ইংরেজি যেকোনো সংখ্যায় নম্বর লিখুন</span>
      </div>

      {/* Inline Validation Summary pointing to exact students */}
      {invalidStudents.length > 0 ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-status-absent-border bg-status-absent-bg px-4 py-3 text-sm font-semibold text-status-absent-fg"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p>
              {toBanglaDigits(invalidStudents.length)} জন শিক্ষার্থীর নম্বর সঠিক
              নয় — সংরক্ষণ করার আগে ঠিক করুন:
            </p>
            <p className="mt-0.5 text-xs font-medium">
              {invalidStudents
                .map(
                  (s) =>
                    `${s.fullName} (রোল ${toBanglaDigits(s.rollNumber)})`,
                )
                .join(", ")}
            </p>
          </div>
        </div>
      ) : null}

      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-status-absent-border bg-status-absent-bg px-4 py-3 text-sm font-semibold text-status-absent-fg"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      {state.success ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-status-present-border bg-status-present-bg px-4 py-3 text-sm font-semibold text-status-present-fg"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{state.success}</span>
        </div>
      ) : null}

      {/* Instant Student Search */}
      {students.length > 5 ? (
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="নাম বা রোল লিখে শিক্ষার্থী খুঁজুন..."
            aria-label="নম্বর এন্ট্রিতে শিক্ষার্থী খুঁজুন"
            className="pl-10"
          />
        </div>
      ) : null}

      <div className="space-y-2.5">
        {filteredStudents.length === 0 ? (
          <p className="rounded-xl border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
            &ldquo;{searchQuery}&rdquo; নামে বা রোলে কোনো শিক্ষার্থী পাওয়া যায়নি।
          </p>
        ) : (
          filteredStudents.map((st) => {
            const current = rows[st.studentId] ?? {
              rawMarks: "",
              isAbsent: false,
            };
            const rowError = validationErrors[st.studentId];
            const outcome = evaluateMarkOutcome(
              current.rawMarks === "" ? null : current.rawMarks,
              current.isAbsent,
              passMarks,
            );

            return (
              <div
                key={st.studentId}
                className={cn(
                  "rounded-2xl border-2 px-4 py-3 space-y-2",
                  rowError
                    ? "border-destructive bg-status-absent-bg/35"
                    : current.isAbsent
                      ? "border-status-absent-border bg-status-absent-bg/30"
                      : outcome === "failed"
                        ? "border-status-pending-border bg-status-pending-bg/20"
                        : "border-border bg-card",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="flex h-10 min-w-10 shrink-0 items-center justify-center rounded-xl bg-secondary px-2 text-sm font-extrabold">
                      {toBanglaDigits(st.rollNumber)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-foreground">
                        {st.fullName}
                      </p>
                      {showBatchName && st.batchName ? (
                        <p className="text-xs font-medium text-muted-foreground">
                          ব্যাচ: {st.batchName}
                        </p>
                      ) : null}
                      {current.isAbsent ? (
                        <p className="text-xs font-semibold text-status-absent-fg">
                          পরীক্ষায় অনুপস্থিত
                        </p>
                      ) : !rowError && current.rawMarks ? (
                        <p className="text-xs text-muted-foreground">
                          {toBanglaDigits(formatCleanMarks(current.rawMarks))} /{" "}
                          {toBanglaDigits(maxMarks)}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Input
                      type="text"
                      inputMode="decimal"
                      aria-label={`${st.fullName}-এর নম্বর`}
                      aria-invalid={Boolean(rowError)}
                      placeholder={`০–${toBanglaDigits(maxMarks)}`}
                      value={current.rawMarks}
                      disabled={current.isAbsent}
                      onChange={(e) => updateMarks(st.studentId, e.target.value)}
                      className={cn(
                        "w-24 text-center font-bold",
                        rowError ? "border-destructive focus-visible:border-destructive" : "",
                      )}
                    />

                    <button
                      type="button"
                      onClick={() => toggleAbsent(st.studentId)}
                      aria-pressed={current.isAbsent}
                      className={cn(
                        "inline-flex min-h-12 items-center gap-1 rounded-xl border-2 px-3 text-sm font-bold transition-colors",
                        current.isAbsent
                          ? "border-status-absent-border bg-status-absent-bg text-status-absent-fg"
                          : "border-border bg-secondary text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      <span>অনুপস্থিত</span>
                    </button>
                  </div>
                </div>

                {rowError ? (
                  <p className="flex items-center gap-1.5 text-xs font-bold text-status-absent-fg">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{rowError}</span>
                  </p>
                ) : null}
              </div>
            );
          })
        )}
      </div>

      {/* Sticky Save Bar for long mobile lists */}
      <div className="sticky bottom-20 z-20 rounded-2xl border border-border bg-card/95 p-3 shadow-md backdrop-blur md:bottom-4">
        <SubmitButton
          isPending={isPending}
          disabled={invalidStudents.length > 0}
          pendingLabel="নম্বর সংরক্ষণ হচ্ছে..."
          size="lg"
          className="w-full"
        >
          <Save className="h-5 w-5" aria-hidden="true" />
          <span>{subjectName}-এর নম্বর সংরক্ষণ করুন</span>
        </SubmitButton>
      </div>
    </form>
  );
}
