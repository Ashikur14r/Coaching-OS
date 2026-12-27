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
}

interface SetupChecklistProps {
  hasCenterAddressOrPhone: boolean;
  hasClassesAndBatches: boolean;
  hasTeachers: boolean;
  hasStudents: boolean;
  hasGuardians: boolean;
}

/**
 * Guided Day-1 onboarding checklist for new Coaching Center Owners.
 * Automatically hides itself once all 5 setup steps are completed.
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
      label: "১. সেন্টারের ঠিকানা ও যোগাযোগের তথ্য দিন",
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
      id: "teachers",
      label: "৩. শিক্ষক যুক্ত করুন ও ব্যাচ দিন",
      href: "/admin/teachers",
      done: hasTeachers,
    },
    {
      id: "students",
      label: "৪. শিক্ষার্থী নিবন্ধন করুন",
      href: "/admin/students",
      done: hasStudents,
    },
    {
      id: "guardians",
      label: "৫. অভিভাবক যুক্ত করুন",
      href: "/admin/guardians",
      done: hasGuardians,
    },
  ];

  const completedCount = steps.filter((s) => s.done).length;
  if (completedCount === steps.length) {
    return null;
  }

  return (
    <Card className="border-2 border-primary/25 bg-card">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">প্রথম দিনের সেটআপ চেকলিস্ট</CardTitle>
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
            {toBanglaDigits(completedCount)}/{toBanglaDigits(steps.length)}{" "}
            সম্পন্ন
          </span>
        </div>
        <CardDescription>
          নিচের ৫টি ধাপ শেষ করলেই আপনার কোচিং সেন্টার সম্পূর্ণ চালু হয়ে যাবে।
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
