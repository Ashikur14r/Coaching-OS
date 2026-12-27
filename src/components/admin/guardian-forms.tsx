"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Link2,
  Search,
  UserPlus,
} from "lucide-react";
import {
  createAndLinkGuardianAction,
  linkExistingGuardianAction,
  type AdminActionState,
} from "@/actions/admin";
import { CopyLoginCard } from "@/components/admin/copy-login-card";
import { SubmitButton } from "@/components/design-system/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toBanglaDigits, toEnglishDigits } from "@/lib/bangla";

const INITIAL: AdminActionState = {};

export interface StudentOption {
  id: string;
  fullName: string;
  rollNumber: string;
  className: string;
  batchId: string;
  batchName: string;
  hasGuardian: boolean;
}

interface GuardianOption {
  id: string;
  fullName: string;
  phone: string | null;
}

/**
 * Easy student selector for 50–100+ student centers:
 * Filter by Batch + instant Search by name/roll + option to show only unlinked students.
 */
function FilterableStudentSelect({
  id,
  name,
  students,
  defaultUnlinkedOnly = false,
  error,
}: {
  id: string;
  name: string;
  students: StudentOption[];
  defaultUnlinkedOnly?: boolean;
  error?: string;
}) {
  const [batchFilter, setBatchFilter] = useState("");
  const [query, setQuery] = useState("");
  const [unlinkedOnly, setUnlinkedOnly] = useState(defaultUnlinkedOnly);

  const uniqueBatches = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of students) {
      if (!map.has(s.batchId)) {
        map.set(s.batchId, `${s.className} — ${s.batchName}`);
      }
    }
    return Array.from(map.entries()).map(([batchId, label]) => ({
      batchId,
      label,
    }));
  }, [students]);

  const filtered = useMemo(() => {
    const q = toEnglishDigits(query.trim()).toLowerCase();
    return students.filter((s) => {
      if (batchFilter && s.batchId !== batchFilter) return false;
      if (unlinkedOnly && s.hasGuardian) return false;
      if (
        q &&
        !s.fullName.toLowerCase().includes(q) &&
        !toEnglishDigits(s.rollNumber).toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [students, batchFilter, query, unlinkedOnly]);

  return (
    <div className="space-y-2 rounded-2xl border border-border bg-secondary/35 p-3.5 sm:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={id}>শিক্ষার্থী বাছাই করুন *</Label>
        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={unlinkedOnly}
            onChange={(e) => setUnlinkedOnly(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          <span>শুধু যাদের অভিভাবক নেই</span>
        </label>
      </div>

      {/* Batch filter + Quick search */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <select
          aria-label="ব্যাচ অনুযায়ী ফিল্টার"
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          className="flex min-h-11 w-full rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground focus-visible:border-primary focus-visible:outline-none"
        >
          <option value="">সব ব্যাচ ({toBanglaDigits(students.length)} জন)</option>
          {uniqueBatches.map((b) => (
            <option key={b.batchId} value={b.batchId}>
              {b.label}
            </option>
          ))}
        </select>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="নাম বা রোল লিখে খুঁজুন..."
            className="min-h-11 pl-9 text-sm"
          />
        </div>
      </div>

      {/* Filtered Student Dropdown */}
      <select
        id={id}
        name={name}
        required
        className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base font-semibold text-foreground focus-visible:border-primary focus-visible:outline-none"
      >
        <option value="">
          {filtered.length === 0
            ? "-- কোনো শিক্ষার্থী পাওয়া যায়নি --"
            : `-- শিক্ষার্থী নির্বাচন করুন (${toBanglaDigits(filtered.length)} জন) --`}
        </option>
        {filtered.map((st) => (
          <option key={st.id} value={st.id}>
            {st.fullName} • রোল {toBanglaDigits(st.rollNumber)} ({st.className} —{" "}
            {st.batchName}){st.hasGuardian ? "" : " [অভিভাবক নেই]"}
          </option>
        ))}
      </select>

      {error ? (
        <p className="text-sm text-status-absent-fg">{error}</p>
      ) : null}
    </div>
  );
}

export function CreateGuardianForm({
  students,
}: {
  students: StudentOption[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, isPending] = useActionState(
    createAndLinkGuardianAction,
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
          <FilterableStudentSelect
            id="guardian-student"
            name="studentId"
            students={students}
            defaultUnlinkedOnly={students.some((s) => !s.hasGuardian)}
            error={state.fieldErrors?.studentId}
          />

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

          <div className="space-y-1.5 sm:col-span-2">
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

        <FilterableStudentSelect
          id="link-student"
          name="studentId"
          students={students}
          defaultUnlinkedOnly={false}
        />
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
