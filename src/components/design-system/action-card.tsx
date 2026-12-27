import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ActionCardProps {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  badgeText?: string;
  accent?: "primary" | "present" | "pending";
  className?: string;
}

const ACCENT_STYLES = {
  primary: "bg-accent/90 text-primary ring-primary/15",
  present:
    "bg-status-present-bg/90 text-status-present-fg ring-status-present-border/60",
  pending:
    "bg-status-pending-bg/90 text-status-pending-fg ring-status-pending-border/60",
};

/**
 * Visual-first, large tap-target action card.
 * Helps users navigate immediately via clear icon + short Bangla label.
 */
export function ActionCard({
  href,
  title,
  description,
  icon: Icon,
  badgeText,
  accent = "primary",
  className,
}: ActionCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex min-h-20 items-center gap-3.5 rounded-[22px] border border-black/[0.06] bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03),0_8px_24px_-14px_rgba(0,0,0,0.08)] transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-12px_rgba(0,0,0,0.14)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20 active:translate-y-0 active:scale-[0.98]",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] ring-1 ring-inset transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105",
          ACCENT_STYLES[accent],
        )}
        aria-hidden="true"
      >
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[15px] sm:text-base font-bold leading-snug tracking-[-0.01em] text-foreground">
            {title}
          </h3>
          {badgeText ? (
            <span className="shrink-0 whitespace-nowrap rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-foreground/80">
              {badgeText}
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 text-[13px] text-muted-foreground line-clamp-2 leading-snug">
          {description}
        </p>
      </div>

      <ChevronRight
        className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:text-primary"
        aria-hidden="true"
      />
    </Link>
  );
}
