"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Link2, UserPlus } from "lucide-react";
import {
  createAndLinkGuardianAction,
  linkExistingGuardianAction,
  type AdminActionState,
} from "@/actions/admin";
import { CopyLoginCard } from "@/components/admin/copy-login-card";
import { SubmitButton } from "@/components/design-system/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toBanglaDigits } from "@/lib/bangla";

const INITIAL: AdminActionState = {};

interface StudentOption {
  id: string;
  fullName: string;
  rollNumber: string;
  batchName: string;
}

interface GuardianOption {
  id: string;
  fullName: string;
  phone: string | null;
}

export function CreateGuardianForm({
  students,
}: {
  students: StudentOption[];
}) {
  const [state, action, isPending] = useActionState(
    createAndLinkGuardianAction,
    INITIAL,
  );

  return (
    <div className="space-y-4">
      {state.createdLogin ? <CopyLoginCard info={state.createdLogin} /> : null}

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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="guardian-name">অভিভাবকের পূর্ণ নাম *</Label>
            <Input
              id="guardian-name"
              name="fullName"
              placeholder="যেমন: মো. আব্দুল করিম"
              required
            />
            {state.fieldErrors?.fullName ? (
              <p className="text-sm text-status-absent-fg">
                {state.fieldErrors.fullName}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="guardian-phone">মোবাইল নম্বর *</Label>
            <Input
              id="guardian-phone"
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
            <Label htmlFor="guardian-student">শিক্ষার্থী বাছাই করুন *</Label>
            <select
              id="guardian-student"
              name="studentId"
              required
              className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base text-foreground focus-visible:border-primary focus-visible:outline-none"
            >
              <option value="">-- শিক্ষার্থী নির্বাচন করুন --</option>
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.fullName} (রোল {toBanglaDigits(st.rollNumber)} • {st.batchName})
                </option>
              ))}
            </select>
            {state.fieldErrors?.studentId ? (
              <p className="text-sm text-status-absent-fg">
                {state.fieldErrors.studentId}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="guardian-rel">সম্পর্ক</Label>
            <select
              id="guardian-rel"
              name="relationship"
              defaultValue="পিতা"
              className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base text-foreground"
            >
              <option value="পিতা">পিতা</option>
              <option value="মাতা">মাতা</option>
              <option value="বড় ভাই">বড় ভাই</option>
              <option value="বড় বোন">বড় বোন</option>
              <option value="অভিভাবক">অভিভাবক</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="guardian-password">প্রাথমিক পাসওয়ার্ড *</Label>
            <Input
              id="guardian-password"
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

          <div className="space-y-1.5">
            <Label htmlFor="guardian-email">ইমেইল (ঐচ্ছিক)</Label>
            <Input
              id="guardian-email"
              name="email"
              type="email"
              placeholder="guardian@email.com"
            />
          </div>
        </div>

        <SubmitButton
          isPending={isPending}
          pendingLabel="তৈরি হচ্ছে..."
          disabled={students.length === 0}
        >
          <UserPlus className="h-5 w-5" aria-hidden="true" />
          <span>অভিভাবক অ্যাকাউন্ট তৈরি ও যুক্ত করুন</span>
        </SubmitButton>
      </form>
    </div>
  );
}

export function LinkExistingGuardianForm({
  guardians,
  students,
}: {
  guardians: GuardianOption[];
  students: StudentOption[];
}) {
  const [state, action, isPending] = useActionState(
    linkExistingGuardianAction,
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

      {state.success ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-status-present-border bg-status-present-bg px-3.5 py-2.5 text-sm font-semibold text-status-present-fg"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.success}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="link-guardian">বিদ্যমান অভিভাবক</Label>
          <select
            id="link-guardian"
            name="guardianId"
            required
            className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3 text-base text-foreground"
          >
            <option value="">-- অভিভাবক বাছাই করুন --</option>
            {guardians.map((g) => (
              <option key={g.id} value={g.id}>
                {g.fullName} {g.phone ? `(${g.phone})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="link-student">শিক্ষার্থী</Label>
          <select
            id="link-student"
            name="studentId"
            required
            className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3 text-base text-foreground"
          >
            <option value="">-- শিক্ষার্থী বাছাই করুন --</option>
            {students.map((st) => (
              <option key={st.id} value={st.id}>
                {st.fullName} (রোল {toBanglaDigits(st.rollNumber)})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="link-rel">সম্পর্ক</Label>
          <select
            id="link-rel"
            name="relationship"
            defaultValue="পিতা"
            className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3 text-base text-foreground"
          >
            <option value="পিতা">পিতা</option>
            <option value="মাতা">মাতা</option>
            <option value="বড় ভাই">বড় ভাই</option>
            <option value="বড় বোন">বড় বোন</option>
            <option value="অভিভাবক">অভিভাবক</option>
          </select>
        </div>
      </div>

      <SubmitButton
        isPending={isPending}
        pendingLabel="যুক্ত হচ্ছে..."
        variant="secondary"
        disabled={guardians.length === 0 || students.length === 0}
      >
        <Link2 className="h-5 w-5" aria-hidden="true" />
        <span>অভিভাবক ও শিক্ষার্থী যুক্ত করুন</span>
      </SubmitButton>
    </form>
  );
}
