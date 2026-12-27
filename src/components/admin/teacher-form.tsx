"use client";

import { useActionState, useEffect, useRef } from "react";
import { AlertCircle, UserPlus } from "lucide-react";
import { createTeacherAction, type AdminActionState } from "@/actions/admin";
import { CopyLoginCard } from "@/components/admin/copy-login-card";
import { SubmitButton } from "@/components/design-system/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL: AdminActionState = {};

export function CreateTeacherForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, isPending] = useActionState(
    createTeacherAction,
    INITIAL,
  );

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <div className="space-y-4">
      {state.createdLogin ? <CopyLoginCard info={state.createdLogin} /> : null}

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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="teacher-name">শিক্ষকের পূর্ণ নাম</Label>
            <Input
              id="teacher-name"
              name="fullName"
              placeholder="যেমন: মো. কামরুল হাসান"
              required
            />
            {state.fieldErrors?.fullName ? (
              <p className="text-sm text-status-absent-fg">
                {state.fieldErrors.fullName}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="teacher-phone">মোবাইল নম্বর</Label>
            <Input
              id="teacher-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              placeholder="০১৭XXXXXXXX"
              required
            />
            {state.fieldErrors?.phone ? (
              <p className="text-sm text-status-absent-fg">
                {state.fieldErrors.phone}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="teacher-email">ইমেইল (ঐচ্ছিক)</Label>
            <Input
              id="teacher-email"
              name="email"
              type="email"
              placeholder="teacher@email.com"
            />
            {state.fieldErrors?.email ? (
              <p className="text-sm text-status-absent-fg">
                {state.fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="teacher-password">প্রাথমিক পাসওয়ার্ড</Label>
            <Input
              id="teacher-password"
              name="initialPassword"
              type="text"
              placeholder="কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড দিন"
              required
            />
            {state.fieldErrors?.initialPassword ? (
              <p className="text-sm text-status-absent-fg">
                {state.fieldErrors.initialPassword}
              </p>
            ) : null}
          </div>
        </div>

        <SubmitButton isPending={isPending} pendingLabel="শিক্ষক যুক্ত হচ্ছে...">
          <UserPlus className="h-5 w-5" aria-hidden="true" />
          <span>শিক্ষক অ্যাকাউন্ট তৈরি করুন</span>
        </SubmitButton>
      </form>
    </div>
  );
}
