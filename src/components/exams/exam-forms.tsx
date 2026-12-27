"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, MessageSquarePlus, Plus } from "lucide-react";
import {
  addExamSubjectAction,
  createExaminationAction,
  createTeacherCommentAction,
  type ExamActionState,
} from "@/actions/exams";
import { SubmitButton } from "@/components/design-system/submit-button";
import { DateInputBD } from "@/components/ui/date-input-bd";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toBanglaDigits } from "@/lib/bangla";

const INITIAL: ExamActionState = {};

function FeedbackBanner({ state }: { state: ExamActionState }) {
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

export function CreateExamForm({
  role,
  classes,
  batches,
  todayIso,
  onCreated,
}: {
  role: "admin" | "teacher";
  classes: Array<{ id: string; name: string }>;
  batches: Array<{ id: string; classId: string; className: string; name: string }>;
  todayIso: string;
  onCreated?: () => void;
}) {
  const [selectedClassId, setSelectedClassId] = useState(
    classes[0]?.id ?? "",
  );
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const [state, action, isPending] = useActionState(
    createExaminationAction,
    INITIAL,
  );

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      router.refresh();
      onCreated?.();
    }
  }, [state.success, router, onCreated]);

  const classBatches = selectedClassId
    ? batches.filter((b) => b.classId === selectedClassId)
    : [];

  return (
    <form ref={formRef} action={action} className="space-y-4">
      <FeedbackBanner state={state} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="exam-title">পরীক্ষার নাম *</Label>
          <Input
            id="exam-title"
            name="title"
            placeholder="যেমন: সাপ্তাহিক পরীক্ষা ১"
            required
          />
          {state.fieldErrors?.title ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.title}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="exam-subject">বিষয়ের নাম *</Label>
          <Input
            id="exam-subject"
            name="subjectName"
            placeholder="যেমন: গণিত, ইংরেজি"
            required
          />
          {state.fieldErrors?.subjectName ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.subjectName}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="exam-max">পূর্ণমান *</Label>
            <Input
              id="exam-max"
              name="maxMarks"
              inputMode="numeric"
              defaultValue="100"
              required
            />
            {state.fieldErrors?.maxMarks ? (
              <p className="text-sm text-status-absent-fg">
                {state.fieldErrors.maxMarks}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="exam-pass">পাশ নম্বর</Label>
            <Input
              id="exam-pass"
              name="passMarks"
              inputMode="numeric"
              placeholder="৩৩"
            />
            {state.fieldErrors?.passMarks ? (
              <p className="text-sm text-status-absent-fg">
                {state.fieldErrors.passMarks}
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="exam-date">পরীক্ষার তারিখ *</Label>
          <DateInputBD
            id="exam-date"
            name="examDate"
            defaultValue={todayIso}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="exam-class">শ্রেণি *</Label>
          <select
            id="exam-class"
            name="classId"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            required
            className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base text-foreground focus-visible:border-primary focus-visible:outline-none"
          >
            <option value="">-- শ্রেণি নির্বাচন করুন --</option>
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="exam-batch">
            ব্যাচ {role === "teacher" ? "*" : "(ঐচ্ছিক — খালি রাখলে পুরো শ্রেণি)"}
          </Label>
          <select
            id="exam-batch"
            name="batchId"
            required={role === "teacher"}
            className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base text-foreground focus-visible:border-primary focus-visible:outline-none"
          >
            <option value="">
              {role === "teacher"
                ? "-- আপনার ব্যাচ বাছাই করুন --"
                : "-- পুরো শ্রেণি (সব ব্যাচ) --"}
            </option>
            {classBatches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          {state.fieldErrors?.batchId ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.batchId}
            </p>
          ) : null}
        </div>
      </div>

      <SubmitButton
        isPending={isPending}
        pendingLabel="তৈরি হচ্ছে..."
        disabled={classes.length === 0}
      >
        <Plus className="h-5 w-5" aria-hidden="true" />
        <span>নতুন পরীক্ষা তৈরি করুন</span>
      </SubmitButton>
    </form>
  );
}

export function AddSubjectForm({ examinationId }: { examinationId: string }) {
  const [state, action, isPending] = useActionState(
    addExamSubjectAction,
    INITIAL,
  );

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="examinationId" value={examinationId} />
      <FeedbackBanner state={state} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="subject-name">বিষয়ের নাম *</Label>
          <Input
            id="subject-name"
            name="subjectName"
            placeholder="যেমন: গণিত, ইংরেজি, পদার্থবিজ্ঞান"
            required
          />
          {state.fieldErrors?.subjectName ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.subjectName}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="subject-max">পূর্ণমান *</Label>
          <Input
            id="subject-max"
            name="maxMarks"
            inputMode="numeric"
            defaultValue="100"
            required
          />
          {state.fieldErrors?.maxMarks ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.maxMarks}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="subject-pass">পাশ নম্বর</Label>
          <Input
            id="subject-pass"
            name="passMarks"
            inputMode="numeric"
            placeholder="যেমন: ৩৩"
          />
          {state.fieldErrors?.passMarks ? (
            <p className="text-sm text-status-absent-fg">
              {state.fieldErrors.passMarks}
            </p>
          ) : null}
        </div>
      </div>

      <SubmitButton
        isPending={isPending}
        pendingLabel="যুক্ত হচ্ছে..."
        variant="secondary"
      >
        <Plus className="h-5 w-5" aria-hidden="true" />
        <span>বিষয় যুক্ত করুন</span>
      </SubmitButton>
    </form>
  );
}

export function TeacherCommentForm({
  students,
  exams,
}: {
  students: Array<{
    id: string;
    fullName: string;
    rollNumber: string;
    batchName: string;
  }>;
  exams: Array<{ id: string; title: string }>;
}) {
  const [state, action, isPending] = useActionState(
    createTeacherCommentAction,
    INITIAL,
  );

  return (
    <form action={action} className="space-y-4">
      <FeedbackBanner state={state} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="comment-student">শিক্ষার্থী নির্বাচন করুন *</Label>
          <select
            id="comment-student"
            name="studentId"
            required
            className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base text-foreground"
          >
            <option value="">-- শিক্ষার্থী বাছাই করুন --</option>
            {students.map((st) => (
              <option key={st.id} value={st.id}>
                {st.fullName} (রোল {toBanglaDigits(st.rollNumber)} •{" "}
                {st.batchName})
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
          <Label htmlFor="comment-exam">পরীক্ষা (ঐচ্ছিক)</Label>
          <select
            id="comment-exam"
            name="examinationId"
            defaultValue=""
            className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base text-foreground"
          >
            <option value="">-- সাধারণ মন্তব্য --</option>
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="comment-text">শিক্ষকের মন্তব্য *</Label>
        <textarea
          id="comment-text"
          name="comment"
          rows={3}
          required
          placeholder="যেমন: গণিতে ভালো উন্নতি করছে, তবে নিয়মিত অনুশীলন আরও বাড়াতে হবে।"
          className="w-full rounded-xl border-2 border-input bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
        />
        {state.fieldErrors?.comment ? (
          <p className="text-sm text-status-absent-fg">
            {state.fieldErrors.comment}
          </p>
        ) : null}
      </div>

      <label className="flex items-center gap-2.5 text-sm font-semibold text-foreground cursor-pointer">
        <input
          type="checkbox"
          name="isVisibleToGuardian"
          value="true"
          defaultChecked
          className="h-5 w-5 rounded border-input accent-primary"
        />
        <span>অভিভাবক পোর্টালে এই মন্তব্য দেখানো হবে</span>
      </label>

      <SubmitButton
        isPending={isPending}
        pendingLabel="সংরক্ষণ হচ্ছে..."
        disabled={students.length === 0}
      >
        <MessageSquarePlus className="h-5 w-5" aria-hidden="true" />
        <span>মন্তব্য সংরক্ষণ করুন</span>
      </SubmitButton>
    </form>
  );
}
