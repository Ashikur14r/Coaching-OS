"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lock,
  Pencil,
  Save,
  Search,
  Send,
  X,
  XCircle,
} from "lucide-react";
import {
  correctAttendanceAction,
  submitAttendanceAction,
  type AttendanceActionState,
} from "@/actions/attendance";
import { StatusBadge } from "@/components/design-system/status-badge";
import { SubmitButton } from "@/components/design-system/submit-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  canSubmitAttendanceForDate,
  summarizeAttendance,
  type AttendanceStatus,
} from "@/lib/attendance/rules";
import {
  formatBanglaIsoDate,
  formatBanglaTime,
  toBanglaDigits,
  toEnglishDigits,
} from "@/lib/bangla";
import { cn } from "@/lib/utils";
import { useUnsavedChanges } from "@/lib/use-unsaved-changes";
import type { AttendanceSheetStudent } from "@/services/attendance";

const INITIAL: AttendanceActionState = {};

interface AttendanceSheetProps {
  batchId: string;
  batchLabel: string;
  sessionDate: string;
  sessionNumber: number;
  students: AttendanceSheetStudent[];
  existingSession: {
    id: string;
    submittedByName: string;
    submittedAtIso: string;
    updatedByName: string;
    editDeadlineIso: string;
    canEdit: boolean;
  } | null;
  isPastDateForTeacher?: boolean;
}

/**
 * Ultra-simple 2-State Bangla Attendance Sheet:
 * 1. NOT SUBMITTED YET: Shows 1-tap student toggle cards + 2-step Confirm & Submit flow.
 * 2. ALREADY SUBMITTED: Shows an unmistakable green "হাজিরা জমা হয়ে গেছে ✓" completion card
 *    with summary counts, an optional expandable read-only list, and a same-day-only
 *    "আজকের হাজিরা সংশোধন করুন" button at the bottom.
 */
export function AttendanceSheet({
  batchId,
  batchLabel,
  sessionDate,
  sessionNumber,
  students,
  existingSession,
  isPastDateForTeacher = false,
}: AttendanceSheetProps) {
  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>(
    () => {
      const initial: Record<string, AttendanceStatus> = {};
      for (const st of students) {
        initial[st.studentId] = st.status;
      }
      return initial;
    },
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [showSubmittedList, setShowSubmittedList] = useState(false);
  const router = useRouter();

  const isSubmitted = existingSession !== null;
  const isLocked = existingSession !== null && !existingSession.canEdit;
  const canTakeToday = canSubmitAttendanceForDate(sessionDate);

  const [state, formAction, isPending] = useActionState(
    isSubmitted ? correctAttendanceAction : submitAttendanceAction,
    INITIAL,
  );

  // Automatically close confirmation card & exit Edit Mode right after a successful save
  useEffect(() => {
    if (state.success) {
      setConfirming(false);
      setIsEditingExisting(false);
      router.refresh();
    }
  }, [state.success, router]);

  const entries = useMemo(
    () =>
      students.map((st) => ({
        studentId: st.studentId,
        status: statusMap[st.studentId] ?? "present",
      })),
    [students, statusMap],
  );

  const summary = useMemo(() => summarizeAttendance(entries), [entries]);
  const { dirty, markSubmitting } = useUnsavedChanges(JSON.stringify(entries), state);

  const absentStudents = useMemo(
    () =>
      students.filter(
        (st) => (statusMap[st.studentId] ?? "present") === "absent",
      ),
    [students, statusMap],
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

  function toggleStudent(studentId: string) {
    if (isLocked) return;
    setConfirming(false);
    setStatusMap((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === "absent" ? "present" : "absent",
    }));
  }

  function cancelEditing() {
    const reset: Record<string, AttendanceStatus> = {};
    for (const st of students) {
      reset[st.studentId] = st.status;
    }
    setStatusMap(reset);
    setConfirming(false);
    setIsEditingExisting(false);
  }

  /* ==========================================================================
   * STATE A: ALREADY SUBMITTED (Unmistakable Completed Card — NOT an edit form)
   * ======================================================================== */
  if (isSubmitted && !isEditingExisting) {
    return (
      <div className="space-y-4">
        {state.success ? (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-status-present-border bg-status-present-bg px-4 py-3 text-sm font-semibold text-status-present-fg"
          >
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0"
              aria-hidden="true"
            />
            <span>{state.success}</span>
          </div>
        ) : null}

        <Card className="border-2 border-status-present-border bg-status-present-bg/35">
          <CardContent className="pt-6 pb-6 space-y-5 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-status-present-bg text-status-present-fg shadow-xs">
              <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-extrabold text-status-present-fg">
                হাজিরা জমা হয়ে গেছে ✓
              </h2>
              <p className="text-sm font-semibold text-foreground/80">
                {batchLabel} • {formatBanglaIsoDate(sessionDate)}
                {sessionNumber > 1
                  ? ` • সেশন ${toBanglaDigits(sessionNumber)}`
                  : ""}
              </p>
              <p className="text-xs text-muted-foreground">
                জমা দিয়েছেন: {existingSession.submittedByName} •{" "}
                {formatBanglaTime(new Date(existingSession.submittedAtIso))}
              </p>
            </div>

            {/* Clean Summary Counts */}
            <div className="mx-auto grid max-w-md grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-border bg-card p-3">
                <p className="text-xs text-muted-foreground">মোট</p>
                <p className="text-xl font-extrabold text-foreground">
                  {toBanglaDigits(summary.total)}
                </p>
              </div>
              <div className="rounded-xl border border-status-present-border bg-card p-3">
                <p className="text-xs text-status-present-fg">উপস্থিত ✓</p>
                <p className="text-xl font-extrabold text-status-present-fg">
                  {toBanglaDigits(summary.present)}
                </p>
              </div>
              <div className="rounded-xl border border-status-absent-border bg-card p-3">
                <p className="text-xs text-status-absent-fg">অনুপস্থিত ✗</p>
                <p className="text-xl font-extrabold text-status-absent-fg">
                  {toBanglaDigits(summary.absent)}
                </p>
              </div>
            </div>

            {/* Expandable Read-Only Student List */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowSubmittedList((prev) => !prev)}
              >
                {showSubmittedList ? (
                  <>
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    <span>শিক্ষার্থী তালিকা লুকান</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    <span>জমাকৃত তালিকা দেখুন</span>
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {showSubmittedList ? (
          <Card>
            <CardContent className="pt-4 space-y-2">
              {students.map((st) => {
                const stStatus = statusMap[st.studentId] ?? "present";
                return (
                  <div
                    key={st.studentId}
                    className="flex items-center justify-between rounded-xl border border-border bg-secondary/25 px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-bold text-foreground">
                      রোল {toBanglaDigits(st.rollNumber)} — {st.fullName}
                    </span>
                    <StatusBadge status={stStatus} />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        ) : null}

        {/* Same-day-only Edit Footer OR Permanent Lock Notice */}
        {isLocked ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-status-locked-border bg-status-locked-bg px-4 py-3.5 text-xs sm:text-sm font-bold text-status-locked-fg">
            <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              যেদিনের হাজিরা সেদিন ছাড়া (বা নির্ধারিত সময় শেষে) আর সংশোধন করা
              যাবে না।
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
            <span>
              আজকের হাজিরায় কোনো ভুল থাকলে শুধু আজকের মধ্যেই সংশোধন করতে পারবেন।
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditingExisting(true)}
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>হাজিরা সংশোধন করুন</span>
            </Button>
          </div>
        )}
      </div>
    );
  }

  /* ==========================================================================
   * STATE A2: NOT SUBMITTED & NOT TODAY (Strict same-day-only rule)
   * ======================================================================== */
  if (!isSubmitted && !canTakeToday) {
    return (
      <Card className="border-status-locked-border bg-status-locked-bg/60">
        <CardContent className="pt-6 pb-6 text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-status-locked-bg text-status-locked-fg">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-status-locked-fg">
              এই তারিখের হাজিরা নেওয়া যাবে না
            </h2>
            <p className="text-sm text-foreground/80">
              {batchLabel} • {formatBanglaIsoDate(sessionDate)}
            </p>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              এই তারিখে কোনো হাজিরা জমা দেওয়া হয়নি। নিয়ম অনুযায়ী শুধুমাত্র
              আজকের তারিখের হাজিরা নেওয়া ও সংশোধন করা যাবে।
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  /* ==========================================================================
   * STATE B: TAKING NEW ATTENDANCE (or Explicitly Editing Today's Attendance)
   * ======================================================================== */
  return (
    <form action={formAction} onSubmit={markSubmitting} className="space-y-4">
      {dirty ? (
        <p className="text-sm font-semibold text-status-pending-fg" role="status">
          হাজিরার পরিবর্তন এখনো সংরক্ষণ করা হয়নি।
        </p>
      ) : null}
      <input type="hidden" name="batchId" value={batchId} />
      <input type="hidden" name="sessionDate" value={sessionDate} />
      <input type="hidden" name="sessionNumber" value={String(sessionNumber)} />
      {existingSession ? (
        <input type="hidden" name="sessionId" value={existingSession.id} />
      ) : null}
      <input type="hidden" name="entries" value={JSON.stringify(entries)} />

      {/* Live Summary Bar */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <Card className="p-3 text-center">
          <p className="text-xs font-semibold text-muted-foreground">মোট</p>
          <p className="text-xl sm:text-2xl font-extrabold text-foreground">
            {toBanglaDigits(summary.total)}
          </p>
        </Card>
        <Card className="border-status-present-border bg-status-present-bg/40 p-3 text-center">
          <p className="text-xs font-semibold text-status-present-fg">
            উপস্থিত ✓
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-status-present-fg">
            {toBanglaDigits(summary.present)}
          </p>
        </Card>
        <Card className="border-status-absent-border bg-status-absent-bg/40 p-3 text-center">
          <p className="text-xs font-semibold text-status-absent-fg">
            অনুপস্থিত ✗
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-status-absent-fg">
            {toBanglaDigits(summary.absent)}
          </p>
        </Card>
      </div>

      {/* Mode Banner */}
      {isSubmitted ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-primary/30 bg-accent/40 px-4 py-3 text-sm font-semibold text-primary">
          <span>
            সংশোধন মোড চালু আছে — যার অবস্থা বদলাতে চান তার নামের ওপর ট্যাপ
            করুন।
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={cancelEditing}
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>বাতিল করুন</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="rounded-xl bg-accent/50 px-4 py-2.5 text-sm font-semibold text-accent-foreground">
            সব শিক্ষার্থী স্বাভাবিকভাবে <strong>উপস্থিত ✓</strong> হিসেবে চিহ্নিত
            আছে। কেউ অনুপস্থিত থাকলে তার নামের ওপর ট্যাপ করুন।
          </p>
          {isPastDateForTeacher ? (
            <div
              role="note"
              className="flex items-start gap-2 rounded-xl border border-status-pending-border bg-status-pending-bg px-4 py-2.5 text-sm font-semibold text-status-pending-fg"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>
                সতর্কতা: এটি পূর্বের তারিখের হাজিরা। জমা দেওয়ার পর এটি আর সংশোধন
                করা যাবে না — জমা দেওয়ার আগে ভালোভাবে মিলিয়ে নিন।
              </span>
            </div>
          ) : null}
        </div>
      )}

      {/* Action Feedback */}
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
            placeholder="নাম বা রোল লিখে দ্রুত খুঁজুন..."
            aria-label="শিক্ষার্থী খুঁজুন"
            className="pl-10"
          />
        </div>
      ) : null}

      {/* 1-Tap Student List */}
      <div className="space-y-2.5">
        {filteredStudents.length === 0 ? (
          <p className="rounded-xl border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
            &ldquo;{searchQuery}&rdquo; নামে বা রোলে কোনো শিক্ষার্থী পাওয়া যায়নি।
          </p>
        ) : (
          filteredStudents.map((student) => {
            const status = statusMap[student.studentId] ?? "present";
            const isPresent = status === "present";

            return (
              <button
                key={student.studentId}
                type="button"
                onClick={() => toggleStudent(student.studentId)}
                aria-pressed={!isPresent}
                className={cn(
                  "flex min-h-16 w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isPresent
                    ? "border-status-present-border bg-card hover:bg-status-present-bg/20"
                    : "border-status-absent-border bg-status-absent-bg/40 hover:bg-status-absent-bg/60",
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 min-w-10 shrink-0 items-center justify-center rounded-xl bg-secondary px-2 text-sm font-extrabold text-foreground">
                    {toBanglaDigits(student.rollNumber)}
                  </span>
                  <span className="truncate text-base font-bold text-foreground">
                    {student.fullName}
                  </span>
                </div>

                <span
                  className={cn(
                    "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-sm font-bold",
                    isPresent
                      ? "border-status-present-border bg-status-present-bg text-status-present-fg"
                      : "border-status-absent-border bg-status-absent-bg text-status-absent-fg",
                  )}
                >
                  {isPresent ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>উপস্থিত</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      <span>অনুপস্থিত</span>
                    </>
                  )}
                </span>
              </button>
            );
          })
        )}
      </div>

      {/* Optional Correction Reason (only when editing) */}
      {isSubmitted ? (
        <Card>
          <CardContent className="pt-4 space-y-1.5">
            <Label htmlFor="correction-reason">সংশোধনের কারণ (ঐচ্ছিক)</Label>
            <Input
              id="correction-reason"
              name="reason"
              placeholder="যেমন: শিক্ষার্থী পরে ক্লাসে এসেছে"
            />
          </CardContent>
        </Card>
      ) : null}

      {/* 2-Step Confirmation Summary Card OR Sticky Submit Bar */}
      {confirming ? (
        <Card className="sticky bottom-[72px] z-20 max-h-[75dvh] overflow-y-auto border-primary/40 bg-card shadow-[0_16px_48px_-12px_rgba(0,0,0,0.2)] md:bottom-4">
          <CardContent className="pt-5 space-y-3.5">
            <div className="space-y-1.5">
              <p className="text-base font-bold text-foreground">
                জমা দেওয়ার আগে একবার মিলিয়ে নিন
              </p>
              <div className="rounded-xl bg-secondary/45 px-3 py-2 text-sm text-foreground space-y-0.5">
                <p>
                  <span className="font-medium text-muted-foreground">ব্যাচ: </span>
                  <span className="font-bold">{batchLabel}</span>
                </p>
                <p>
                  <span className="font-medium text-muted-foreground">তারিখ: </span>
                  <span className="font-bold">
                    {formatBanglaIsoDate(sessionDate)}
                    {sessionNumber > 1
                      ? ` • সেশন ${toBanglaDigits(sessionNumber)}`
                      : ""}
                  </span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-secondary/60 p-3 text-center text-sm">
              <div>
                <p className="text-xs text-muted-foreground">মোট</p>
                <p className="font-bold tabular-nums">{toBanglaDigits(summary.total)}</p>
              </div>
              <div>
                <p className="text-xs text-status-present-fg">উপস্থিত</p>
                <p className="font-bold tabular-nums text-status-present-fg">
                  {toBanglaDigits(summary.present)}
                </p>
              </div>
              <div>
                <p className="text-xs text-status-absent-fg">অনুপস্থিত</p>
                <p className="font-bold tabular-nums text-status-absent-fg">
                  {toBanglaDigits(summary.absent)}
                </p>
              </div>
            </div>

            {absentStudents.length === 0 ? (
              <p className="rounded-xl bg-status-present-bg/50 px-3 py-2 text-sm font-semibold text-status-present-fg">
                সব শিক্ষার্থী উপস্থিত ✓
              </p>
            ) : (
              <div className="rounded-xl border border-status-absent-border bg-status-absent-bg/35 px-3 py-2 text-sm">
                <p className="font-bold text-status-absent-fg">
                  অনুপস্থিত ({toBanglaDigits(absentStudents.length)} জন):
                </p>
                <p className="mt-0.5 text-foreground">
                  {absentStudents
                    .map(
                      (s) =>
                        `${s.fullName} (রোল ${toBanglaDigits(s.rollNumber)})`,
                    )
                    .join(", ")}
                </p>
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
              <SubmitButton
                isPending={isPending}
                pendingLabel={
                  isSubmitted ? "সংরক্ষণ হচ্ছে..." : "হাজিরা জমা হচ্ছে..."
                }
                size="lg"
                className="w-full sm:flex-1"
              >
                {isSubmitted ? (
                  <>
                    <Save className="h-5 w-5" aria-hidden="true" />
                    <span>হ্যাঁ, সংশোধন সংরক্ষণ করুন</span>
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" aria-hidden="true" />
                    <span>হ্যাঁ, চূড়ান্ত জমা দিন</span>
                  </>
                )}
              </SubmitButton>

              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={isPending}
                onClick={() => setConfirming(false)}
                className="w-full sm:w-auto"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                <span>ফিরে যান</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="glass-bar sticky bottom-[72px] z-20 rounded-[22px] border border-black/[0.08] p-2.5 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.16)] md:bottom-4">
          <Button
            type="button"
            size="lg"
            className="w-full whitespace-normal text-center leading-snug"
            onClick={() => setConfirming(true)}
          >
            {isSubmitted ? (
              <>
                <Save className="h-5 w-5" aria-hidden="true" />
                <span>
                  সংশোধন যাচাই করুন ({toBanglaDigits(summary.present)}✓ •{" "}
                  {toBanglaDigits(summary.absent)}✗)
                </span>
              </>
            ) : (
              <>
                <Send className="h-5 w-5" aria-hidden="true" />
                <span>
                  হাজিরা জমা দিন ({toBanglaDigits(summary.present)}✓ •{" "}
                  {toBanglaDigits(summary.absent)}✗)
                </span>
              </>
            )}
          </Button>
        </div>
      )}
    </form>
  );
}
