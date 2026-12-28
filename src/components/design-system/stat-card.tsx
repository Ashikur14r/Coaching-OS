import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type StatTone = "primary" | "present" | "absent" | "pending" | "neutral";

const TONE_STYLES: Record<
  StatTone,
  { iconBg: string; iconFg: string; ring: string }
> = {
  primary: {
    iconBg: "bg-accent/90",
    iconFg: "text-primary",
    ring: "ring-primary/15",
  },
  present: {
    iconBg: "bg-status-present-bg/90",
    iconFg: "text-status-present-fg",
    ring: "ring-status-present-border/60",
  },
  absent: {
    iconBg: "bg-status-absent-bg/90",
    iconFg: "text-status-absent-fg",
    ring: "ring-status-absent-border/60",
  },
  pending: {
    iconBg: "bg-status-pending-bg/90",
    iconFg: "text-status-pending-fg",
    ring: "ring-status-pending-border/60",
  },
  neutral: {
    iconBg: "bg-secondary",
    iconFg: "text-secondary-foreground",
    ring: "ring-border",
  },
};

interface StatCardProps {
  label: string;
  value: string;
  helperText?: string;
  icon: LucideIcon;
  tone?: StatTone;
  className?: string;
}

/**
 * Large, high-contrast visual KPI card designed for quick scanning on smartphones.
 */
export function StatCard({
  label,
  value,
  helperText,
  icon: Icon,
  tone = "primary",
  className,
}: StatCardProps) {
  const { iconBg, iconFg, ring } = TONE_STYLES[tone];

  return (
    <Card
      className={cn(
        "p-4 sm:p-5 transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:shadow-[0_4px_20px_-10px_rgba(0,0,0,0.12)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-[13px] sm:text-sm font-medium text-muted-foreground">
            {label}
          </p>
          <p className="text-2xl sm:text-[30px] font-bold tracking-[-0.025em] tabular-nums text-foreground leading-tight">
            {value}
          </p>
          {helperText ? (
            <p className="text-[13px] text-muted-foreground leading-snug">
              {helperText}
            </p>
          ) : null}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ring-inset",
            iconBg,
            iconFg,
            ring,
          )}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
