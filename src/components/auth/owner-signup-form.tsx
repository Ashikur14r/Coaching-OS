"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, Building2, Eye, EyeOff } from "lucide-react";
import { ownerSignupAction, type AuthActionState } from "@/actions/auth";
import { SubmitButton } from "@/components/design-system/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL_STATE: AuthActionState = {};

export function OwnerSignupForm({
  defaultInviteCode = "",
}: {
  defaultInviteCode?: string;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, isPending] = useActionState(
    ownerSignupAction,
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
        <Label htmlFor="inviteCode">আমন্ত্রণ কোড (Invite Code) *</Label>
        <Input
          id="inviteCode"
          name="inviteCode"
          type="text"
          defaultValue={defaultInviteCode}
          placeholder="যেমন: COS-7K9P2M"
          className="uppercase tracking-wider font-bold"
          required
        />
        <p className="text-xs text-muted-foreground">
          কোচিংওএস থেকে পাওয়া এককালীন আমন্ত্রণ কোডটি দিন। কোড না থাকলে কোচিংওএস
          টিমের সাথে যোগাযোগ করুন।
        </p>
        {state.fieldErrors?.inviteCode ? (
          <p className="text-sm font-medium text-status-absent-fg">
            {state.fieldErrors.inviteCode}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="centerName">কোচিং সেন্টার বা প্রাইভেট ব্যাচের নাম</Label>
        <Input
          id="centerName"
          name="centerName"
          type="text"
          placeholder="যেমন: প্রতিভা কোচিং বা রহিম স্যার প্রাইভেট ব্যাচ"
          required
        />
        {state.fieldErrors?.centerName ? (
          <p className="text-sm font-medium text-status-absent-fg">
            {state.fieldErrors.centerName}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="fullName">পরিচালকের পূর্ণ নাম</Label>
        <Input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="আপনার নাম লিখুন"
          required
        />
        {state.fieldErrors?.fullName ? (
          <p className="text-sm font-medium text-status-absent-fg">
            {state.fieldErrors.fullName}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="phone">মোবাইল নম্বর</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="০১৭XXXXXXXX"
          required
        />
        {state.fieldErrors?.phone ? (
          <p className="text-sm font-medium text-status-absent-fg">
            {state.fieldErrors.phone}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">ইমেইল (ঐচ্ছিক)</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="example@email.com"
        />
        {state.fieldErrors?.email ? (
          <p className="text-sm font-medium text-status-absent-fg">
            {state.fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড দিন"
            className="pr-12"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Eye className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
        {state.fieldErrors?.password ? (
          <p className="text-sm font-medium text-status-absent-fg">
            {state.fieldErrors.password}
          </p>
        ) : null}
      </div>

      <SubmitButton
        isPending={isPending}
        pendingLabel="অ্যাকাউন্ট তৈরি হচ্ছে..."
        className="w-full"
        size="lg"
      >
        <Building2 className="h-5 w-5" aria-hidden="true" />
        <span>কোচিং সেন্টার তৈরি করুন</span>
      </SubmitButton>

      <div className="border-t border-border pt-4 text-center text-sm text-muted-foreground">
        আগেই অ্যাকাউন্ট আছে?{" "}
        <Link
          href="/login"
          className="font-bold text-primary underline-offset-4 hover:underline"
        >
          লগইন করুন
        </Link>
      </div>
    </form>
  );
}
