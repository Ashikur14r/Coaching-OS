import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type StatTone = "primary" | "present" | "absent" | "pending" | "neutral";

const TONE_STYLES: Record<StatTone, { iconBg: string; iconFg: string }> = {
  primary: {
    iconBg: "bg-accent",
    iconFg: "text-primary",
  },
  present: {
    iconBg: "bg-status-present-bg",
    iconFg: "text-status-present-fg",
  },
  absent: {
    iconBg: "bg-status-absent-bg",
    iconFg: "text-status-absent-fg",
  },
  pending: {
    iconBg: "bg-status-pending-bg",
    iconFg: "text-status-pending-fg",
  },
  neutral: {
    iconBg: "bg-secondary",
    iconFg: "text-secondary-foreground",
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
  const { iconBg, iconFg } = TONE_STYLES[tone];

  return (
    <Card className={cn("p-4 sm:p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-semibold text-muted-foreground">{label}</p>
          <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            {value}
          </p>
          {helperText ? (
            <p className="text-xs sm:text-sm text-muted-foreground">
              {helperText}
            </p>
          ) : null}
        </div>
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl",
            iconBg,
            iconFg,
          )}
          aria-hidden="true"
        >
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </Card>
  );
}
