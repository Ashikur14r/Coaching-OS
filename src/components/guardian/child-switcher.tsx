import Link from "next/link";
import { UserRound } from "lucide-react";
import { toBanglaDigits } from "@/lib/bangla";
import { cn } from "@/lib/utils";
import type { LinkedChild } from "@/services/guardian";

interface ChildSwitcherProps {
  basePath: string;
  linkedChildren: readonly LinkedChild[];
  selectedStudentId: string;
  extraQuery?: Record<string, string>;
}

/**
 * Effortless 1-tap switcher for guardians with multiple linked children.
 * Always preserves the selected child across Guardian portal screens.
 */
export function ChildSwitcher({
  basePath,
  linkedChildren,
  selectedStudentId,
  extraQuery,
}: ChildSwitcherProps) {
  if (linkedChildren.length <= 1) {
    const only = linkedChildren[0];
    if (!only) return null;

    return (
      <div className="no-print flex items-center gap-3 rounded-2xl border border-primary/20 bg-card px-4 py-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
          <UserRound className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-base font-extrabold text-foreground">
            {only.fullName}
          </p>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {only.className} • {only.batchName} • রোল{" "}
            {toBanglaDigits(only.rollNumber)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="no-print space-y-2">
      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
        সন্তান নির্বাচন করুন ({toBanglaDigits(linkedChildren.length)} জন)
      </p>
      <div className="flex flex-wrap gap-2">
        {linkedChildren.map((child) => {
          const isSelected = child.studentId === selectedStudentId;
          const search = new URLSearchParams({
            ...(extraQuery ?? {}),
            student: child.studentId,
          });

          return (
            <Link
              key={child.studentId}
              href={`${basePath}?${search.toString()}`}
              aria-current={isSelected ? "true" : undefined}
              className={cn(
                "flex min-h-12 items-center gap-2.5 rounded-2xl border-2 px-4 py-2 text-sm font-bold transition-all",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-card text-foreground hover:border-primary/40",
              )}
            >
              <UserRound className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {child.fullName} ({child.className})
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
