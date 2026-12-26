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
  primary: "bg-accent text-primary",
  present: "bg-status-present-bg text-status-present-fg",
  pending: "bg-status-pending-bg text-status-pending-fg",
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
        "group flex min-h-20 items-center gap-4 rounded-2xl border-2 border-border bg-card p-4 shadow-xs transition-all hover:border-primary/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99]",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl",
          ACCENT_STYLES[accent],
        )}
        aria-hidden="true"
      >
        <Icon className="h-7 w-7" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base sm:text-lg font-bold leading-snug text-foreground">
            {title}
          </h3>
          {badgeText ? (
            <span className="shrink-0 whitespace-nowrap rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">
              {badgeText}
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground line-clamp-2">
          {description}
        </p>
      </div>

      <ChevronRight
        className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
        aria-hidden="true"
      />
    </Link>
  );
}
