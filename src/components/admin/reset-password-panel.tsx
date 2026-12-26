"use client";

import { useActionState } from "react";
import { KeyRound, AlertCircle } from "lucide-react";
import {
  resetMemberPasswordAction,
  type AdminActionState,
} from "@/actions/admin";
import { CopyLoginCard } from "@/components/admin/copy-login-card";
import { SubmitButton } from "@/components/design-system/submit-button";

const INITIAL: AdminActionState = {};

export function ResetPasswordPanel({
  profileId,
  role,
}: {
  profileId: string;
  role: "teacher" | "guardian";
}) {
  const [state, action, isPending] = useActionState(
    resetMemberPasswordAction,
    INITIAL,
  );

  return (
    <div className="space-y-3">
      <form action={action}>
        <input type="hidden" name="profileId" value={profileId} />
        <input type="hidden" name="role" value={role} />
        <SubmitButton
          isPending={isPending}
          pendingLabel="রিসেট হচ্ছে..."
          variant="outline"
          size="sm"
        >
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          <span>পাসওয়ার্ড রিসেট করুন</span>
        </SubmitButton>
      </form>

      {state.error ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-status-absent-border bg-status-absent-bg px-3 py-2 text-xs font-semibold text-status-absent-fg"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      {state.createdLogin ? <CopyLoginCard info={state.createdLogin} /> : null}
    </div>
  );
}
