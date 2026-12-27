"use client";

import { useActionState, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Plus,
} from "lucide-react";
import {
  createInviteCodeAction,
  platformLoginAction,
  type PlatformActionState,
} from "@/actions/platform";
import { SubmitButton } from "@/components/design-system/submit-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatInviteShareMessage } from "@/lib/auth/invite";

const INITIAL: PlatformActionState = {};

export function PlatformLoginForm() {
  const [state, action, isPending] = useActionState(
    platformLoginAction,
    INITIAL,
  );

  return (
    <form action={action} className="space-y-4">
      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-status-absent-border bg-status-absent-bg px-3.5 py-2.5 text-sm font-semibold text-status-absent-fg"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="platform-key">প্ল্যাটফর্ম মালিক সিকিউরিটি কী</Label>
        <Input
          id="platform-key"
          name="platformKey"
          type="password"
          placeholder="আপনার গোপন PLATFORM_ADMIN_KEY লিখুন"
          required
        />
      </div>

      <SubmitButton
        isPending={isPending}
        pendingLabel="যাচাই হচ্ছে..."
        className="w-full"
        size="lg"
      >
        <KeyRound className="h-5 w-5" aria-hidden="true" />
        <span>প্যানেলে প্রবেশ করুন</span>
      </SubmitButton>
    </form>
  );
}

export function CopyInviteButton({
  code,
  signupUrl,
  note,
}: {
  code: string;
  signupUrl: string;
  note?: string | null;
}) {
  const [copied, setCopied] = useState(false);
  const message = formatInviteShareMessage(code, signupUrl, note);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = message;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <Button
      type="button"
      size="sm"
      variant={copied ? "secondary" : "outline"}
      onClick={handleCopy}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-status-present-fg" aria-hidden="true" />
          <span>কপি হয়েছে ✓</span>
        </>
      ) : (
        <>
          <Copy className="h-4 w-4" aria-hidden="true" />
          <span>আমন্ত্রণ লিংক কপি করুন</span>
        </>
      )}
    </Button>
  );
}

export function CreateInviteForm() {
  const [state, action, isPending] = useActionState(
    createInviteCodeAction,
    INITIAL,
  );

  return (
    <div className="space-y-4">
      {state.createdInvite ? (
        <Card className="border-2 border-status-present-border bg-status-present-bg/40">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-status-present-fg">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <CardTitle className="text-base text-status-present-fg">
                নতুন কোড তৈরি হয়েছে: {state.createdInvite.code}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <pre className="whitespace-pre-wrap rounded-xl border border-border bg-card p-3.5 text-sm leading-relaxed text-foreground font-sans">
              {formatInviteShareMessage(
                state.createdInvite.code,
                state.createdInvite.signupUrl,
                state.createdInvite.note,
              )}
            </pre>
            <CopyInviteButton
              code={state.createdInvite.code}
              signupUrl={state.createdInvite.signupUrl}
              note={state.createdInvite.note}
            />
          </CardContent>
        </Card>
      ) : null}

      <form action={action} className="space-y-4">
        {state.error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-status-absent-border bg-status-absent-bg px-3.5 py-2.5 text-sm font-semibold text-status-absent-fg"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{state.error}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="invite-note">কোচিংয়ের নাম বা নোট (ঐচ্ছিক)</Label>
            <Input
              id="invite-note"
              name="note"
              placeholder="যেমন: প্রতিভা কোচিং — ৳৫০০ জানুয়ারি পাইলট"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="invite-expiry">মেয়াদ (দিন — ঐচ্ছিক)</Label>
            <Input
              id="invite-expiry"
              name="expiryDays"
              inputMode="numeric"
              defaultValue="14"
              placeholder="১৪"
            />
          </div>
        </div>

        <SubmitButton isPending={isPending} pendingLabel="কোড তৈরি হচ্ছে...">
          <Plus className="h-5 w-5" aria-hidden="true" />
          <span>নতুন এককালীন কোড তৈরি করুন</span>
        </SubmitButton>
      </form>
    </div>
  );
}
