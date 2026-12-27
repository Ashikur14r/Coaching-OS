import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-semibold leading-none whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-black/[0.06] bg-secondary text-secondary-foreground",
        outline: "border-black/[0.1] text-foreground",
        present:
          "border-status-present-border/70 bg-status-present-bg text-status-present-fg",
        absent:
          "border-status-absent-border/70 bg-status-absent-bg text-status-absent-fg",
        pending:
          "border-status-pending-border/70 bg-status-pending-bg text-status-pending-fg",
        locked:
          "border-status-locked-border bg-status-locked-bg text-status-locked-fg",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
