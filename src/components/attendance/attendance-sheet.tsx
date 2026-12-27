"use client";

import { useActionState, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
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
 * Ultra-simple 1-tap Bangla Attendance Sheet:
 * - Instant search by student name or roll (supports 50–100+ student batches on small phones).
 * - Single tap toggles Present (✓ green) <-> Absent (✗ red).
 * - 2-step confirmation review summary before final submission (shows absent student names!).
 * - Sticky bottom submit bar for effortless thumb reach.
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

  const isCorrection = existingSession !== null;
  const isLocked = existingSession !== null && !existingSession.canEdit;
  /** Submitted sessions open in calm read-only View Mode until user clicks "হাজিরা সংশোধন করুন" */
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const isReadOnly = isLocked || (isCorrection && !isEditingExisting);

  const [state, formAction, isPending] = useActionState(
    isCorrection ? correctAttendanceAction : submitAttendanceAction,
    INITIAL,
  );

  const entries = useMemo(
    () =>
      students.map((st) => ({
        studentId: st.studentId,
        status: statusMap[st.studentId] ?? "present",
      })),
    [students, statusMap],
  );

  const summary = useMemo(() => summarizeAttendance(entries), [entries]);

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
    if (isReadOnly) return;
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

  return (
    <form action={formAction} className="space-y-4">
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

      {/* Session Audit / Submitted Banner */}
      {existingSession ? (
        <div
          className={cn(
            "rounded-2xl border-2 px-4 py-3.5 text-sm space-y-2.5",
            isLocked
              ? "border-status-locked-border bg-status-locked-bg text-status-locked-fg"
              : "border-status-present-border bg-status-present-bg/45 text-foreground",
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-0.5">
              <p className="flex items-center gap-1.5 text-base font-extrabold text-status-present-fg">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>এই ক্লাসের হাজিরা জমা দেওয়া হয়ে গেছে</span>
              </p>
              <p className="text-xs font-medium text-muted-foreground">
                জমা দিয়েছেন: {existingSession.submittedByName} • সর্বশেষ আপডেট:{" "}
                {existingSession.updatedByName} •{" "}
                {new Intl.DateTimeFormat("bn-BD", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Asia/Dhaka",
                }).format(new Date(existingSession.submittedAtIso))}
                {!isLocked
                  ? ` • শিক্ষকের সংশোধনের শেষ সময়: ${formatBanglaTime(new Date(existingSession.editDeadlineIso))}`
                  : ""}
              </p>
            </div>
            {isLocked ? (
              <StatusBadge
                status="locked"
                labelOverride="লক করা (শুধু পরিচালক)"
              />
            ) : (
              <StatusBadge status="present" labelOverride="জমা সম্পন্ন ✓" />
            )}
          </div>

          {!isLocked && !isEditingExisting ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditingExisting(true)}
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>হাজিরা সংশোধন করুন</span>
            </Button>
          ) : !isLocked && isEditingExisting ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-card/80 px-3 py-2 text-xs font-semibold text-primary">
              <span>
                সংশোধন মোড চালু আছে — যে শিক্ষার্থীর অবস্থা বদলাতে চান তার ওপর
                ট্যাপ করুন।
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={cancelEditing}
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>সংশোধন বাতিল</span>
              </Button>
            </div>
          ) : null}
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
                সতর্কতা: এটি পূর্বের তারিখের হাজিরা। জমা দেওয়ার পর এটি
                স্বয়ংক্রিয়ভাবে লক হয়ে যাবে — জমা দেওয়ার আগে সব শিক্ষার্থীর তথ্য
                ভালোভাবে মিলিয়ে নিন।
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

      {/* Instant Student Search (helpful for 50–100 student batches on small phones) */}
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
                disabled={isReadOnly}
                onClick={() => toggleStudent(student.studentId)}
                aria-pressed={!isPresent}
                className={cn(
                  "flex min-h-16 w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isPresent
                    ? "border-status-present-border bg-card hover:bg-status-present-bg/20"
                    : "border-status-absent-border bg-status-absent-bg/40 hover:bg-status-absent-bg/60",
                  isReadOnly
                    ? "cursor-default opacity-95"
                    : "active:scale-[0.99]",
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

      {/* Optional Correction Reason (shown ONLY when explicitly in Edit Mode) */}
      {isCorrection && isEditingExisting && !isLocked ? (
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
      {isLocked ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-status-locked-border bg-status-locked-bg px-4 py-4 text-sm font-bold text-status-locked-fg">
          <Lock className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>
            ক্লাস শেষ হয়ে যাওয়ায় হাজিরা লক করা আছে। সংশোধনের জন্য পরিচালকের সাথে
            যোগাযোগ করুন।
          </span>
        </div>
      ) : isCorrection && !isEditingExisting ? null : confirming ? (
        <Card className="sticky bottom-20 z-20 border-2 border-primary bg-card shadow-lg md:bottom-4">
          <CardContent className="pt-5 space-y-3.5">
            <div className="space-y-1">
              <p className="text-base font-extrabold text-foreground">
                জমা দেওয়ার আগে একবার মিলিয়ে নিন
              </p>
              <p className="text-sm text-muted-foreground">
                {batchLabel} • {formatBanglaIsoDate(sessionDate)}
                {sessionNumber > 1
                  ? ` • সেশন ${toBanglaDigits(sessionNumber)}`
                  : ""}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-secondary/50 p-3 text-center text-sm">
              <div>
                <p className="text-xs text-muted-foreground">মোট</p>
                <p className="font-extrabold">{toBanglaDigits(summary.total)}</p>
              </div>
              <div>
                <p className="text-xs text-status-present-fg">উপস্থিত</p>
                <p className="font-extrabold text-status-present-fg">
                  {toBanglaDigits(summary.present)}
                </p>
              </div>
              <div>
                <p className="text-xs text-status-absent-fg">অনুপস্থিত</p>
                <p className="font-extrabold text-status-absent-fg">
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
                  isCorrection
                    ? "সংশোধন সংরক্ষণ হচ্ছে..."
                    : "হাজিরা জমা হচ্ছে..."
                }
                size="lg"
                className="flex-1"
              >
                {isCorrection ? (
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
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                <span>ফিরে যান</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="sticky bottom-20 z-20 rounded-2xl border border-border bg-card/95 p-3 shadow-md backdrop-blur md:bottom-4">
          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={() => setConfirming(true)}
          >
            {isCorrection ? (
              <>
                <Save className="h-5 w-5" aria-hidden="true" />
                <span>
                  সংশোধন যাচাই ও সংরক্ষণ করুন ({toBanglaDigits(summary.present)}{" "}
                  উপস্থিত, {toBanglaDigits(summary.absent)} অনুপস্থিত)
                </span>
              </>
            ) : (
              <>
                <Send className="h-5 w-5" aria-hidden="true" />
                <span>
                  হাজিরা যাচাই ও জমা দিন ({toBanglaDigits(summary.present)}{" "}
                  উপস্থিত, {toBanglaDigits(summary.absent)} অনুপস্থিত)
                </span>
              </>
            )}
          </Button>
        </div>
      )}
    </form>
  );
}
