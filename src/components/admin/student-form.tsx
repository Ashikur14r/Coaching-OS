"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  UserPlus,
} from "lucide-react";
import { createStudentAction, type AdminActionState } from "@/actions/admin";
import { SubmitButton } from "@/components/design-system/submit-button";
import { DateInputBD } from "@/components/ui/date-input-bd";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL: AdminActionState = {};

interface StudentFormProps {
  classes: Array<{ id: string; name: string }>;
  batches: Array<{ id: string; classId: string; name: string }>;
  todayIso: string;
}

export function CreateStudentForm({
  classes,
  batches,
  todayIso,
}: StudentFormProps) {
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [showOptional, setShowOptional] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const [state, action, isPending] = useActionState(
    createStudentAction,
    INITIAL,
  );

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setSelectedClassId("");
      router.refresh();
    }
  }, [state.success, router]);

  const filteredBatches = selectedClassId
    ? batches.filter((b) => b.classId === selectedClassId)
    : [];

  return (
    <form ref={formRef} action={action} className="space-y-4">
      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-status-absent-border bg-status-absent-bg px-3.5 py-2.5 text-sm font-semibold text-status-absent-fg"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      {state.success ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-status-present-border bg-status-present-bg px-3.5 py-2.5 text-sm font-semibold text-status-present-fg"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.success}</span>
        </div>
      ) : null}

      {/* Required Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="student-name">শিক্ষার্থীর পূর্ণ নাম *</Label>
          <Input
            id="student-name"
            name="fullName"
            placeholder="যেমন: তানভীর আহমেদ"
            required
          />
          {state.fieldErrors?.fullName ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.fullName}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="student-roll">রোল নম্বর *</Label>
          <Input
            id="student-roll"
            name="rollNumber"
            placeholder="যেমন: ০১ বা ১০১"
            required
          />
          {state.fieldErrors?.rollNumber ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.rollNumber}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="student-class">শ্রেণি *</Label>
          <select
            id="student-class"
            name="classId"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            required
            className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base text-foreground focus-visible:border-primary focus-visible:outline-none"
          >
            <option value="">-- শ্রেণি বাছাই করুন --</option>
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name}
              </option>
            ))}
          </select>
          {state.fieldErrors?.classId ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.classId}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="student-batch">ব্যাচ *</Label>
          <select
            id="student-batch"
            name="batchId"
            required
            disabled={!selectedClassId}
            className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base text-foreground disabled:opacity-50 focus-visible:border-primary focus-visible:outline-none"
          >
            <option value="">
              {selectedClassId
                ? "-- ব্যাচ বাছাই করুন --"
                : "আগে শ্রেণি বাছাই করুন"}
            </option>
            {filteredBatches.map((batch) => (
              <option key={batch.id} value={batch.id}>
                {batch.name}
              </option>
            ))}
          </select>
          {state.fieldErrors?.batchId ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.batchId}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="student-admission">ভর্তির তারিখ (দিন-মাস-বছর) *</Label>
          <DateInputBD
            id="student-admission"
            name="admissionDate"
            defaultValue={todayIso}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="student-monthly-fee">মাসিক বেতন (৳ ঐচ্ছিক)</Label>
          <Input
            id="student-monthly-fee"
            name="monthlyFee"
            type="text"
            inputMode="numeric"
            placeholder="যেমন: ১০০০ (প্রতি মাসে অটো বসবে)"
          />
          {state.fieldErrors?.monthlyFee ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.monthlyFee}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="student-status">অবস্থা *</Label>
          <select
            id="student-status"
            name="status"
            defaultValue="active"
            className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base text-foreground focus-visible:border-primary focus-visible:outline-none"
          >
            <option value="active">সক্রিয়</option>
            <option value="inactive">নিষ্ক্রিয়</option>
          </select>
        </div>
      </div>

      {/* Collapsible Optional Fields */}
      <div>
        <button
          type="button"
          onClick={() => setShowOptional((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
        >
          {showOptional ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
          <span>
            {showOptional
              ? "অতিরিক্ত তথ্য লুকান"
              : "অতিরিক্ত তথ্য যোগ করুন (ঐচ্ছিক: স্কুল, ফোন, ঠিকানা)"}
          </span>
        </button>

        {showOptional ? (
          <div className="mt-3 grid grid-cols-1 gap-4 rounded-2xl border border-border bg-secondary/40 p-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="student-school">স্কুলের নাম</Label>
              <Input
                id="student-school"
                name="schoolName"
                placeholder="যেমন: সরকারি উচ্চ বিদ্যালয়"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="student-gender">লিঙ্গ</Label>
              <select
                id="student-gender"
                name="gender"
                defaultValue=""
                className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base text-foreground"
              >
                <option value="">নির্বাচন করুন</option>
                <option value="ছাত্র">ছাত্র</option>
                <option value="ছাত্রী">ছাত্রী</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="student-phone">শিক্ষার্থীর ফোন</Label>
              <Input
                id="student-phone"
                name="studentPhone"
                type="tel"
                placeholder="০১৭XXXXXXXX"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="student-address">ঠিকানা</Label>
              <Input
                id="student-address"
                name="address"
                placeholder="বাসা/গ্রামের ঠিকানা"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="student-notes">বিশেষ নোট</Label>
              <Input
                id="student-notes"
                name="notes"
                placeholder="প্রয়োজনীয় কোনো মন্তব্য থাকলে লিখুন"
              />
            </div>
          </div>
        ) : null}
      </div>

      <SubmitButton
        isPending={isPending}
        pendingLabel="নিবন্ধন হচ্ছে..."
        disabled={batches.length === 0}
      >
        <UserPlus className="h-5 w-5" aria-hidden="true" />
        <span>শিক্ষার্থী নিবন্ধন করুন</span>
      </SubmitButton>
    </form>
  );
}
