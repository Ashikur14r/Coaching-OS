"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, LogIn, Mail, Phone, AlertCircle } from "lucide-react";
import { loginAction, type AuthActionState } from "@/actions/auth";
import { SubmitButton } from "@/components/design-system/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { LoginMethod } from "@/lib/auth/validation";

const INITIAL_STATE: AuthActionState = {};

export function LoginForm() {
  const [method, setMethod] = useState<LoginMethod>("phone");
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="method" value={method} />

      {/* Phone (Default) / Email Toggle */}
      <div
        role="tablist"
        aria-label="লগইন মাধ্যম"
        className="grid grid-cols-2 gap-2 rounded-2xl bg-secondary p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={method === "phone"}
          onClick={() => setMethod("phone")}
          className={cn(
            "flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold transition-colors",
            method === "phone"
              ? "bg-card text-primary shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          <span>মোবাইল নম্বর</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={method === "email"}
          onClick={() => setMethod("email")}
          className={cn(
            "flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold transition-colors",
            method === "email"
              ? "bg-card text-primary shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          <span>ইমেইল</span>
        </button>
      </div>

      {/* Form-level Error */}
      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-status-absent-border bg-status-absent-bg px-4 py-3 text-sm font-semibold text-status-absent-fg"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      {/* Identifier Input */}
      <div className="space-y-1.5">
        <Label htmlFor="identifier">
          {method === "phone" ? "মোবাইল নম্বর" : "ইমেইল ঠিকানা"}
        </Label>
        <Input
          id="identifier"
          name="identifier"
          type={method === "phone" ? "tel" : "email"}
          inputMode={method === "phone" ? "tel" : "email"}
          autoComplete={method === "phone" ? "tel" : "email"}
          placeholder={
            method === "phone" ? "01712-345678" : "example@email.com"
          }
          aria-invalid={Boolean(state.fieldErrors?.identifier)}
          required
        />
        {state.fieldErrors?.identifier ? (
          <p className="text-sm font-medium text-status-absent-fg">
            {state.fieldErrors.identifier}
          </p>
        ) : null}
      </div>

      {/* Password Input */}
      <div className="space-y-1.5">
        <Label htmlFor="password">পাসওয়ার্ড</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="আপনার পাসওয়ার্ড লিখুন"
            className="pr-12"
            aria-invalid={Boolean(state.fieldErrors?.password)}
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
        pendingLabel="লগইন হচ্ছে..."
        className="w-full"
        size="lg"
      >
        <LogIn className="h-5 w-5" aria-hidden="true" />
        <span>লগইন করুন</span>
      </SubmitButton>

      <p className="rounded-2xl bg-secondary/70 px-3.5 py-2.5 text-center text-[13px] leading-relaxed text-muted-foreground">
        অভিভাবক ও শিক্ষকরা লগইন নম্বর ও পাসওয়ার্ড কোচিং সেন্টার থেকে সংগ্রহ
        করুন।
      </p>

      <div className="border-t border-border pt-3.5 text-center text-sm text-muted-foreground">
        <span className="block">আপনি কি কোচিং সেন্টারের পরিচালক?</span>
        <Link
          href="/signup"
          className="mt-1 inline-block font-bold text-primary underline-offset-4 hover:underline"
        >
          নতুন কোচিং সেন্টার খুলুন
        </Link>
      </div>
    </form>
  );
}
