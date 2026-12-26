"use client";

import { useActionState } from "react";
import { AlertCircle, KeyRound } from "lucide-react";
import { changePasswordAction, type AuthActionState } from "@/actions/auth";
import { SubmitButton } from "@/components/design-system/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL_STATE: AuthActionState = {};

export function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState(
    changePasswordAction,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-status-absent-border bg-status-absent-bg px-4 py-3 text-sm font-semibold text-status-absent-fg"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="currentPassword">বর্তমান পাসওয়ার্ড</Label>
        <Input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          placeholder="কোচিং থেকে পাওয়া পাসওয়ার্ড লিখুন"
          required
        />
        {state.fieldErrors?.currentPassword ? (
          <p className="text-sm font-medium text-status-absent-fg">
            {state.fieldErrors.currentPassword}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="newPassword">নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)</Label>
        <Input
          id="newPassword"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          placeholder="আপনার পছন্দের নতুন পাসওয়ার্ড দিন"
          required
        />
        {state.fieldErrors?.newPassword ? (
          <p className="text-sm font-medium text-status-absent-fg">
            {state.fieldErrors.newPassword}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="confirmPassword">নতুন পাসওয়ার্ড আবার লিখুন</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="একই পাসওয়ার্ড পুনরায় লিখুন"
          required
        />
        {state.fieldErrors?.confirmPassword ? (
          <p className="text-sm font-medium text-status-absent-fg">
            {state.fieldErrors.confirmPassword}
          </p>
        ) : null}
      </div>

      <SubmitButton
        isPending={isPending}
        pendingLabel="সংরক্ষণ হচ্ছে..."
        className="w-full"
        size="lg"
      >
        <KeyRound className="h-5 w-5" aria-hidden="true" />
        <span>নতুন পাসওয়ার্ড সংরক্ষণ করুন</span>
      </SubmitButton>
    </form>
  );
}
