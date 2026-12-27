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
        "group flex min-h-20 items-center gap-4 rounded-2xl border border-border/85 bg-card p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_16px_-8px_rgba(15,23,42,0.06)] transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_8px_22px_-8px_rgba(15,118,110,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:translate-y-0 active:scale-[0.99]",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset transition-transform duration-150 group-hover:scale-105",
          ACCENT_STYLES[accent],
        )}
        aria-hidden="true"
      >
        <Icon className="h-6 w-6 sm:h-7 sm:w-7" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base sm:text-lg font-bold leading-snug text-foreground group-hover:text-primary transition-colors">
            {title}
          </h3>
          {badgeText ? (
            <span className="shrink-0 whitespace-nowrap rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold text-secondary-foreground">
              {badgeText}
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground line-clamp-2">
          {description}
        </p>
      </div>

      <ChevronRight
        className="h-5 w-5 shrink-0 text-muted-foreground/70 transition-all duration-150 group-hover:translate-x-1 group-hover:text-primary"
        aria-hidden="true"
      />
    </Link>
  );
}
