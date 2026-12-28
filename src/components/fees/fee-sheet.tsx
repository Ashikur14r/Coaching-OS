"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Banknote,
  CheckCircle2,
  RotateCcw,
  Search,
  AlertCircle,
} from "lucide-react";
import {
  markFeeDueAction,
  recordFeePaymentAction,
  type FeeActionState,
} from "@/actions/fees";
import { StatusBadge } from "@/components/design-system/status-badge";
import { SubmitButton } from "@/components/design-system/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  formatBanglaDate,
  toBanglaDigits,
  toEnglishDigits,
} from "@/lib/bangla";
import type { StudentFeeRow } from "@/services/fees";

interface BatchOption {
  id: string;
  name: string;
  className: string;
}

interface FeeSheetProps {
  feeMonth: string;
  monthLabel: string;
  students: StudentFeeRow[];
  batches: BatchOption[];
  initialBatchId?: string;
}

type FilterStatus = "all" | "due" | "paid";

const initialState: FeeActionState = {};

function FeeStudentCard({
  student,
  feeMonth,
  defaultAmount,
}: {
  student: StudentFeeRow;
  feeMonth: string;
  defaultAmount: string;
}) {
  const router = useRouter();
  const [state, action, isPaying] = useActionState(
    recordFeePaymentAction,
    initialState,
  );
  const [customAmount, setCustomAmount] = useState<string | null>(null);
  const [note, setNote] = useState(student.note ?? "");
  const [confirmingPay, setConfirmingPay] = useState(false);
  const [confirmingDue, setConfirmingDue] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  useEffect(() => {
    if (defaultAmount.trim() !== "") {
      setCustomAmount(null);
      setConfirmingPay(false);
      setClientError(null);
    }
  }, [defaultAmount]);

  useEffect(() => {
    if (state.success) {
      setConfirmingPay(false);
      setClientError(null);
      router.refresh();
    }
  }, [state.success, router]);

  const effectiveAmount =
    customAmount !== null
      ? customAmount
      : defaultAmount.trim() !== ""
        ? defaultAmount
        : student.amount > 0
          ? String(student.amount)
          : student.defaultMonthlyFee !== null
            ? String(student.defaultMonthlyFee)
            : "";

  if (student.status === "paid") {
    return (
      <div className="rounded-[20px] border border-status-present-border/80 bg-status-present-bg/30 p-4 space-y-2.5 transition-all">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-status-present-bg text-sm font-extrabold text-status-present-fg">
              {toBanglaDigits(student.rollNumber)}
            </span>
            <div className="min-w-0">
              <p className="truncate font-bold text-foreground">
                {student.fullName}
              </p>
              <p className="text-xs font-medium text-muted-foreground">
                {student.className} — {student.batchName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-lg font-extrabold text-status-present-fg">
              ৳{toBanglaDigits(student.amount)}
            </span>
            <StatusBadge status="present" labelOverride="পরিশোধিত ✓" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-status-present-border/50 pt-2.5 text-sm text-muted-foreground">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm">
            {student.paidAtIso ? (
              <span>তারিখ: {formatBanglaDate(new Date(student.paidAtIso))}</span>
            ) : null}
            {student.note ? <span>• {student.note}</span> : null}
          </div>

          {!confirmingDue ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setConfirmingDue(true)}
              className="h-9 px-3 text-xs sm:text-sm text-muted-foreground hover:text-status-absent-fg hover:bg-status-absent-bg"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>বাকি করুন</span>
            </Button>
          ) : null}
        </div>

        {confirmingDue ? (
          <div className="rounded-2xl border border-status-absent-border bg-status-absent-bg/45 p-3 space-y-2.5">
            <p className="text-sm font-semibold text-status-absent-fg">
              {student.fullName}-এর ৳{toBanglaDigits(student.amount)} পরিশোধিত
              থেকে আবার &ldquo;বাকি আছে&rdquo; করবেন?
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <form action={markFeeDueAction}>
                <input
                  type="hidden"
                  name="studentId"
                  value={student.studentId}
                />
                <input type="hidden" name="feeMonth" value={feeMonth} />
                <SubmitButton
                  variant="destructive"
                  size="sm"
                  pendingLabel="আপডেট হচ্ছে..."
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>হ্যাঁ, বাকি করুন</span>
                </SubmitButton>
              </form>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setConfirmingDue(false)}
              >
                বাতিল
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  function handleRequestPayConfirm() {
    const cleaned = toEnglishDigits(effectiveAmount).trim();
    const numeric = Number(cleaned);
    if (!cleaned || !Number.isFinite(numeric) || numeric <= 0) {
      setClientError("সঠিক টাকার পরিমাণ লিখুন (যেমন: ১০০০)।");
      return;
    }
    setClientError(null);
    setConfirmingPay(true);
  }

  return (
    <div className="rounded-[20px] border border-black/[0.06] bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-extrabold text-foreground">
            {toBanglaDigits(student.rollNumber)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-bold text-foreground">
              {student.fullName}
            </p>
            <p className="text-xs sm:text-sm font-medium text-muted-foreground">
              {student.className} — {student.batchName}
            </p>
          </div>
        </div>

        <StatusBadge status="pending" labelOverride="বাকি আছে" />
      </div>

      <form action={action} className="space-y-3">
        <input type="hidden" name="studentId" value={student.studentId} />
        <input type="hidden" name="feeMonth" value={feeMonth} />

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[140px_1fr_auto] sm:items-end">
          <div>
            <Label htmlFor={`amount-${student.studentId}`} className="sr-only">
              টাকার পরিমাণ
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base font-bold text-muted-foreground">
                ৳
              </span>
              <Input
                id={`amount-${student.studentId}`}
                name="amount"
                type="text"
                inputMode="numeric"
                required
                placeholder="যেমন: ১০০০"
                value={effectiveAmount}
                onChange={(e) => {
                  setCustomAmount(e.target.value);
                  setConfirmingPay(false);
                  setClientError(null);
                }}
                className="pl-8 font-bold"
              />
            </div>
          </div>

          <div>
            <Label htmlFor={`note-${student.studentId}`} className="sr-only">
              মন্তব্য (ঐচ্ছিক)
            </Label>
            <Input
              id={`note-${student.studentId}`}
              name="note"
              type="text"
              placeholder="মন্তব্য (ঐচ্ছিক, যেমন: নগদ / বিকাশ)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {!confirmingPay ? (
            <Button
              type="button"
              onClick={handleRequestPayConfirm}
              className="w-full sm:w-auto"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>পরিশোধিত ✓</span>
            </Button>
          ) : null}
        </div>

        {confirmingPay ? (
          <div className="rounded-2xl border border-status-present-border bg-status-present-bg/45 p-3 space-y-2.5">
            <p className="text-sm font-semibold text-status-present-fg">
              {student.fullName}-এর ৳{toBanglaDigits(effectiveAmount.trim())}{" "}
              পরিশোধিত হিসেবে সংরক্ষণ করবেন?
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <SubmitButton
                isPending={isPaying}
                size="sm"
                pendingLabel="সংরক্ষণ..."
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>হ্যাঁ, সংরক্ষণ করুন</span>
              </SubmitButton>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isPaying}
                onClick={() => setConfirmingPay(false)}
              >
                বাতিল
              </Button>
            </div>
          </div>
        ) : null}
      </form>

      {clientError || state.error ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-status-absent-border bg-status-absent-bg/50 px-3 py-2 text-sm font-semibold text-status-absent-fg"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{clientError ?? state.error}</span>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Fast, minimalist Monthly Tuition Fee Sheet for Admins & Solo Tutors.
 * Supports instant batch filtering, name/roll search, default fee pre-fill, and 1-tap Paid toggle.
 */
export function FeeSheet({
  feeMonth,
  monthLabel,
  students,
  batches,
  initialBatchId = "",
}: FeeSheetProps) {
  const [selectedBatchId, setSelectedBatchId] = useState(initialBatchId);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [defaultAmount, setDefaultAmount] = useState("");

  const batchScopedStudents = useMemo(() => {
    if (!selectedBatchId) return students;
    return students.filter((s) => s.batchId === selectedBatchId);
  }, [students, selectedBatchId]);

  const counts = useMemo(() => {
    let paid = 0;
    let collected = 0;
    for (const st of batchScopedStudents) {
      if (st.status === "paid") {
        paid += 1;
        collected += st.amount;
      }
    }
    return {
      total: batchScopedStudents.length,
      paid,
      due: batchScopedStudents.length - paid,
      collected,
    };
  }, [batchScopedStudents]);

  const filteredStudents = useMemo(() => {
    const q = toEnglishDigits(searchQuery.trim().toLowerCase());
    return batchScopedStudents.filter((st) => {
      if (statusFilter !== "all" && st.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const nameMatch = st.fullName.toLowerCase().includes(q);
      const rollMatch = toEnglishDigits(st.rollNumber.toLowerCase()).includes(q);
      return nameMatch || rollMatch;
    });
  }, [batchScopedStudents, statusFilter, searchQuery]);

  return (
    <div className="space-y-4">
      {/* Filter & Quick Default Amount Controls */}
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {/* Batch Filter */}
          <div className="space-y-1.5">
            <Label htmlFor="fee-batch-filter">ব্যাচ অনুযায়ী দেখুন</Label>
            <select
              id="fee-batch-filter"
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base font-semibold text-foreground focus-visible:border-primary focus-visible:outline-none"
            >
              <option value="">সকল ব্যাচ ({toBanglaDigits(students.length)})</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.className} — {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Search */}
          <div className="space-y-1.5">
            <Label htmlFor="fee-student-search">শিক্ষার্থী খুঁজুন</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="fee-student-search"
                type="search"
                placeholder="নাম বা রোল নম্বর..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Quick Default Fee Amount Pre-fill */}
          <div className="space-y-1.5">
            <Label htmlFor="fee-default-amount">
              দ্রুত বেতন বসান (৳ ঐচ্ছিক)
            </Label>
            <div className="relative">
              <Banknote
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="fee-default-amount"
                type="text"
                inputMode="numeric"
                placeholder="যেমন: ১০০০ (সব বাকির ঘরে বসবে)"
                value={defaultAmount}
                onChange={(e) => setDefaultAmount(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {/* iOS Segmented Status Filter */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div
            role="tablist"
            aria-label="বেতনের অবস্থা"
            className="inline-flex flex-wrap gap-1 rounded-full bg-[#ebebef] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === "all"}
              onClick={() => setStatusFilter("all")}
              className={`tactile min-h-9 rounded-full px-4 text-sm font-semibold ${
                statusFilter === "all"
                  ? "bg-white text-foreground shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              সব ({toBanglaDigits(counts.total)})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === "due"}
              onClick={() => setStatusFilter("due")}
              className={`tactile min-h-9 rounded-full px-4 text-sm font-semibold ${
                statusFilter === "due"
                  ? "bg-white text-status-pending-fg shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              বাকি আছে ({toBanglaDigits(counts.due)})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === "paid"}
              onClick={() => setStatusFilter("paid")}
              className={`tactile min-h-9 rounded-full px-4 text-sm font-semibold ${
                statusFilter === "paid"
                  ? "bg-white text-status-present-fg shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              পরিশোধিত ({toBanglaDigits(counts.paid)})
            </button>
          </div>

          {selectedBatchId ? (
            <p className="text-xs font-bold text-primary">
              এই ব্যাচে আদায় ({monthLabel}): ৳{toBanglaDigits(counts.collected)}
            </p>
          ) : null}
        </div>
      </div>

      {/* Student Fee List */}
      {filteredStudents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <p className="font-bold text-foreground">কোনো শিক্ষার্থী পাওয়া যায়নি</p>
          <p className="mt-1 text-sm text-muted-foreground">
            অন্য ব্যাচ বা ফিল্টার নির্বাচন করে দেখুন।
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredStudents.map((student) => (
            <FeeStudentCard
              key={`${student.studentId}-${feeMonth}-${student.status}`}
              student={student}
              feeMonth={feeMonth}
              defaultAmount={defaultAmount}
            />
          ))}
        </div>
      )}
    </div>
  );
}
