import Link from "next/link";
import { CheckCircle2, Circle, ChevronRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toBanglaDigits } from "@/lib/bangla";
import { cn } from "@/lib/utils";

interface SetupStep {
  id: string;
  label: string;
  href: string;
  done: boolean;
  optional?: boolean;
}

interface SetupChecklistProps {
  hasCenterAddressOrPhone: boolean;
  hasClassesAndBatches: boolean;
  hasTeachers: boolean;
  hasStudents: boolean;
  hasGuardians: boolean;
}

/**
 * Guided Day-1 onboarding checklist for BOTH Coaching Centers and Solo Private Tutors.
 * "Add Teacher" is marked optional so solo tutors who teach all batches themselves
 * complete onboarding cleanly in 4 essential steps without needing dummy teacher accounts.
 */
export function AdminSetupChecklist({
  hasCenterAddressOrPhone,
  hasClassesAndBatches,
  hasTeachers,
  hasStudents,
  hasGuardians,
}: SetupChecklistProps) {
  const steps: SetupStep[] = [
    {
      id: "center",
      label: "১. সেন্টার বা প্রাইভেট ব্যাচের ঠিকানা ও তথ্য দিন",
      href: "/admin/settings",
      done: hasCenterAddressOrPhone,
    },
    {
      id: "batches",
      label: "২. শ্রেণি ও ব্যাচ তৈরি করুন",
      href: "/admin/settings",
      done: hasClassesAndBatches,
    },
    {
      id: "students",
      label: "৩. শিক্ষার্থী নিবন্ধন করুন",
      href: "/admin/students",
      done: hasStudents,
    },
    {
      id: "guardians",
      label: "৪. অভিভাবক যুক্ত করুন",
      href: "/admin/guardians",
      done: hasGuardians,
    },
    {
      id: "teachers",
      label: "অতিরিক্ত শিক্ষক যুক্ত করুন (নিজেই পড়ালে দরকার নেই — ঐচ্ছিক)",
      href: "/admin/teachers",
      done: hasTeachers,
      optional: true,
    },
  ];

  const requiredSteps = steps.filter((s) => !s.optional);
  const completedRequired = requiredSteps.filter((s) => s.done).length;
  if (completedRequired === requiredSteps.length) {
    return null;
  }

  return (
    <Card className="border-2 border-primary/25 bg-card">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">প্রথম দিনের সেটআপ চেকলিস্ট</CardTitle>
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
            {toBanglaDigits(completedRequired)}/
            {toBanglaDigits(requiredSteps.length)} মূল ধাপ সম্পন্ন
          </span>
        </div>
        <CardDescription>
          নিচের ৪টি মূল ধাপ শেষ করলেই আপনার সেন্টার বা প্রাইভেট ব্যাচ সম্পূর্ণ
          চালু হয়ে যাবে।
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {steps.map((step) => (
          <Link
            key={step.id}
            href={step.href}
            className={cn(
              "flex min-h-12 items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors",
              step.done
                ? "border-status-present-border bg-status-present-bg/35 text-status-present-fg"
                : step.optional
                  ? "border-dashed border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  : "border-border bg-secondary/40 text-foreground hover:border-primary/40 hover:bg-secondary",
            )}
          >
            <span className="flex items-center gap-2.5">
              {step.done ? (
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              ) : (
                <Circle
                  className="h-5 w-5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
              <span className={step.done ? "line-through opacity-85" : ""}>
                {step.label}
              </span>
            </span>
            {step.done ? (
              <span className="text-xs font-bold">সম্পন্ন ✓</span>
            ) : (
              <ChevronRight
                className="h-4 w-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            )}
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
