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
      <div className="no-print flex items-center gap-3.5 rounded-[20px] border border-black/[0.06] bg-card px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-primary ring-1 ring-inset ring-primary/15">
          <UserRound className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-base font-bold text-foreground">
            {only.fullName}
          </p>
          <p className="text-[13px] text-muted-foreground">
            {only.className} • {only.batchName} • রোল{" "}
            {toBanglaDigits(only.rollNumber)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="no-print space-y-2">
      <p className="text-xs font-semibold text-muted-foreground">
        সন্তান নির্বাচন করুন ({toBanglaDigits(linkedChildren.length)} জন)
      </p>
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-[#e9e9ee] p-1.5">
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
                "tactile flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold",
                isSelected
                  ? "bg-white text-foreground shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.04]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <UserRound
                className={cn(
                  "h-4 w-4 shrink-0",
                  isSelected ? "text-primary" : "text-muted-foreground",
                )}
                aria-hidden="true"
              />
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
