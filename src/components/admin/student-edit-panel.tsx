"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Pencil, Save, X } from "lucide-react";
import { updateStudentAction, type AdminActionState } from "@/actions/admin";
import { SubmitButton } from "@/components/design-system/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL: AdminActionState = {};

interface StudentEditPanelProps {
  studentId: string;
  defaultFullName: string;
  defaultRollNumber: string;
  defaultBatchId: string;
  defaultMonthlyFee: number | null;
  defaultSchoolName: string;
  batches: Array<{ id: string; className: string; name: string }>;
}

export function StudentEditPanel({
  studentId,
  defaultFullName,
  defaultRollNumber,
  defaultBatchId,
  defaultMonthlyFee,
  defaultSchoolName,
  batches,
}: StudentEditPanelProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const [state, action, isPending] = useActionState(
    updateStudentAction,
    INITIAL,
  );

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [state.success, router]);

  if (!open) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
        <span>তথ্য বদলান</span>
      </Button>
    );
  }

  return (
    <form
      action={action}
      className="w-full space-y-3 rounded-xl border border-primary/30 bg-secondary/40 p-3.5"
    >
      <input type="hidden" name="studentId" value={studentId} />

      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-foreground">শিক্ষার্থীর তথ্য সম্পাদনা</p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="বন্ধ করুন"
          className="rounded-lg p-1 text-muted-foreground hover:bg-secondary"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {state.error ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg bg-status-absent-bg px-3 py-2 text-xs font-semibold text-status-absent-fg"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      {state.success ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg bg-status-present-bg px-3 py-2 text-xs font-semibold text-status-present-fg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.success}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`edit-name-${studentId}`} className="text-xs">
            পূর্ণ নাম
          </Label>
          <Input
            id={`edit-name-${studentId}`}
            name="fullName"
            defaultValue={defaultFullName}
            required
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`edit-roll-${studentId}`} className="text-xs">
            রোল নম্বর
          </Label>
          <Input
            id={`edit-roll-${studentId}`}
            name="rollNumber"
            defaultValue={defaultRollNumber}
            required
          />
          {state.fieldErrors?.rollNumber ? (
            <p className="text-xs text-status-absent-fg">
              {state.fieldErrors.rollNumber}
            </p>
          ) : null}
        </div>
        <div className="space-y-1">
          <Label htmlFor={`edit-batch-${studentId}`} className="text-xs">
            ব্যাচ
          </Label>
          <select
            id={`edit-batch-${studentId}`}
            name="batchId"
            defaultValue={defaultBatchId}
            className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3 text-sm text-foreground"
          >
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.className} — {b.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor={`edit-fee-${studentId}`} className="text-xs">
            মাসিক বেতন (৳ ঐচ্ছিক)
          </Label>
          <Input
            id={`edit-fee-${studentId}`}
            name="monthlyFee"
            type="text"
            inputMode="numeric"
            placeholder="যেমন: ১০০০"
            defaultValue={
              defaultMonthlyFee !== null ? String(defaultMonthlyFee) : ""
            }
          />
          {state.fieldErrors?.monthlyFee ? (
            <p className="text-xs text-status-absent-fg">
              {state.fieldErrors.monthlyFee}
            </p>
          ) : null}
        </div>
        <div className="space-y-1">
          <Label htmlFor={`edit-school-${studentId}`} className="text-xs">
            স্কুলের নাম
          </Label>
          <Input
            id={`edit-school-${studentId}`}
            name="schoolName"
            defaultValue={defaultSchoolName}
          />
        </div>
      </div>

      <SubmitButton
        isPending={isPending}
        pendingLabel="আপডেট হচ্ছে..."
        size="sm"
      >
        <Save className="h-4 w-4" aria-hidden="true" />
        <span>সংরক্ষণ করুন</span>
      </SubmitButton>
    </form>
  );
}
