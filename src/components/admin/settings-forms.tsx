"use client";

import { useActionState, useEffect, useRef } from "react";
import { AlertCircle, CheckCircle2, Plus, Save } from "lucide-react";
import {
  createBatchAction,
  createClassAction,
  updateCenterProfileAction,
  type AdminActionState,
} from "@/actions/admin";
import { SubmitButton } from "@/components/design-system/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL: AdminActionState = {};

function ActionFeedback({ state }: { state: AdminActionState }) {
  if (state.error) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2 rounded-xl border border-status-absent-border bg-status-absent-bg px-3.5 py-2.5 text-sm font-semibold text-status-absent-fg"
      >
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{state.error}</span>
      </div>
    );
  }
  if (state.success) {
    return (
      <div
        role="status"
        className="flex items-start gap-2 rounded-xl border border-status-present-border bg-status-present-bg px-3.5 py-2.5 text-sm font-semibold text-status-present-fg"
      >
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{state.success}</span>
      </div>
    );
  }
  return null;
}

export function CenterProfileForm({
  defaultName,
  defaultPhone,
  defaultAddress,
}: {
  defaultName: string;
  defaultPhone: string;
  defaultAddress: string;
}) {
  const [state, action, isPending] = useActionState(
    updateCenterProfileAction,
    INITIAL,
  );

  return (
    <form action={action} className="space-y-4">
      <ActionFeedback state={state} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="center-name">কোচিং সেন্টারের নাম</Label>
          <Input
            id="center-name"
            name="name"
            defaultValue={defaultName}
            required
          />
          {state.fieldErrors?.name ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.name}
            </p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="center-phone">যোগাযোগের মোবাইল নম্বর</Label>
          <Input
            id="center-phone"
            name="phone"
            type="tel"
            defaultValue={defaultPhone}
            placeholder="০১৭XXXXXXXX"
          />
          {state.fieldErrors?.phone ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.phone}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="center-address">ঠিকানা</Label>
        <Input
          id="center-address"
          name="address"
          defaultValue={defaultAddress}
          placeholder="কোচিং সেন্টারের ঠিকানা লিখুন"
        />
      </div>

      <SubmitButton isPending={isPending} pendingLabel="সংরক্ষণ হচ্ছে...">
        <Save className="h-5 w-5" aria-hidden="true" />
        <span>তথ্য সংরক্ষণ করুন</span>
      </SubmitButton>
    </form>
  );
}

export function CreateClassForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, isPending] = useActionState(createClassAction, INITIAL);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form ref={formRef} action={action} className="space-y-3">
      <ActionFeedback state={state} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="class-name">নতুন শ্রেণির নাম</Label>
          <Input
            id="class-name"
            name="name"
            placeholder="যেমন: নবম শ্রেণি, দশম শ্রেণি, এইচএসসি ১ম বর্ষ"
            required
          />
          {state.fieldErrors?.name ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.name}
            </p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="class-order">ক্রম নম্বর (ঐচ্ছিক)</Label>
          <Input
            id="class-order"
            name="displayOrder"
            inputMode="numeric"
            placeholder="যেমন: ৯"
          />
        </div>
      </div>

      <SubmitButton isPending={isPending} pendingLabel="যোগ হচ্ছে...">
        <Plus className="h-5 w-5" aria-hidden="true" />
        <span>শ্রেণি যোগ করুন</span>
      </SubmitButton>
    </form>
  );
}

export function CreateBatchForm({
  classes,
}: {
  classes: Array<{ id: string; name: string }>;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, isPending] = useActionState(createBatchAction, INITIAL);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form ref={formRef} action={action} className="space-y-3">
      <ActionFeedback state={state} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="batch-class">শ্রেণি নির্বাচন করুন</Label>
          <select
            id="batch-class"
            name="classId"
            required
            className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base text-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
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
          <Label htmlFor="batch-name">ব্যাচের নাম</Label>
          <Input
            id="batch-name"
            name="name"
            placeholder="যেমন: সকাল ব্যাচ, বিকাল-ক"
            required
          />
          {state.fieldErrors?.name ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.name}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="batch-start">ক্লাস শুরু (ঐচ্ছিক)</Label>
          <Input id="batch-start" name="defaultStartTime" type="time" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="batch-end">ক্লাস শেষ (ঐচ্ছিক)</Label>
          <Input id="batch-end" name="defaultEndTime" type="time" />
          {state.fieldErrors?.defaultEndTime ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.defaultEndTime}
            </p>
          ) : null}
        </div>
        <div className="col-span-2 space-y-1.5 sm:col-span-1">
          <Label htmlFor="batch-note">সময়সূচি নোট (ঐচ্ছিক)</Label>
          <Input
            id="batch-note"
            name="scheduleNote"
            placeholder="যেমন: শনি-সোম-বুধ"
          />
        </div>
      </div>

      <SubmitButton
        isPending={isPending}
        pendingLabel="তৈরি হচ্ছে..."
        disabled={classes.length === 0}
      >
        <Plus className="h-5 w-5" aria-hidden="true" />
        <span>ব্যাচ তৈরি করুন</span>
      </SubmitButton>
    </form>
  );
}
