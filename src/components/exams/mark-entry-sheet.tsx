"use client";

import { useActionState, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Save, XCircle } from "lucide-react";
import { saveExamMarksAction, type ExamActionState } from "@/actions/exams";
import { SubmitButton } from "@/components/design-system/submit-button";
import { Input } from "@/components/ui/input";
import { toBanglaDigits } from "@/lib/bangla";
import { evaluateMarkOutcome, formatCleanMarks } from "@/lib/exams/scoring";
import { cn } from "@/lib/utils";

const INITIAL: ExamActionState = {};

interface StudentMarkRow {
  studentId: string;
  fullName: string;
  rollNumber: string;
  initialMarks: string;
  initialAbsent: boolean;
}

interface MarkEntrySheetProps {
  examinationId: string;
  examSubjectId: string;
  subjectName: string;
  maxMarks: number;
  passMarks: number | null;
  students: StudentMarkRow[];
}

export function MarkEntrySheet({
  examinationId,
  examSubjectId,
  subjectName,
  maxMarks,
  passMarks,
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
    <form action={action} className="space-y-4">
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

      <div className="space-y-2.5">
        {students.map((st) => {
          const current = rows[st.studentId] ?? {
            rawMarks: "",
            isAbsent: false,
          };
          const outcome = evaluateMarkOutcome(
            current.rawMarks === "" ? null : current.rawMarks,
            current.isAbsent,
            passMarks,
          );

          return (
            <div
              key={st.studentId}
              className={cn(
                "flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3",
                current.isAbsent
                  ? "border-status-absent-border bg-status-absent-bg/30"
                  : outcome === "failed"
                    ? "border-status-pending-border bg-status-pending-bg/20"
                    : "border-border bg-card",
              )}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="flex h-10 min-w-10 shrink-0 items-center justify-center rounded-xl bg-secondary px-2 text-sm font-extrabold">
                  {toBanglaDigits(st.rollNumber)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-foreground">
                    {st.fullName}
                  </p>
                  {current.isAbsent ? (
                    <p className="text-xs font-semibold text-status-absent-fg">
                      পরীক্ষায় অনুপস্থিত
                    </p>
                  ) : current.rawMarks ? (
                    <p className="text-xs text-muted-foreground">
                      {formatCleanMarks(current.rawMarks)} / {maxMarks}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Input
                  type="text"
                  inputMode="decimal"
                  aria-label={`${st.fullName}-এর নম্বর`}
                  placeholder={`০–${toBanglaDigits(maxMarks)}`}
                  value={current.rawMarks}
                  disabled={current.isAbsent}
                  onChange={(e) => updateMarks(st.studentId, e.target.value)}
                  className="w-24 text-center font-bold"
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
          );
        })}
      </div>

      <SubmitButton
        isPending={isPending}
        pendingLabel="নম্বর সংরক্ষণ হচ্ছে..."
        size="lg"
        className="w-full"
      >
        <Save className="h-5 w-5" aria-hidden="true" />
        <span>{subjectName}-এর নম্বর সংরক্ষণ করুন</span>
      </SubmitButton>
    </form>
  );
}
