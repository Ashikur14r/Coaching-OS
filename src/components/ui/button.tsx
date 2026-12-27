import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-base font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-b from-[#118279] to-[#0d6962] text-primary-foreground shadow-[0_2px_10px_-2px_rgba(15,118,110,0.45)] hover:brightness-105 hover:shadow-[0_4px_14px_-2px_rgba(15,118,110,0.5)] active:scale-[0.98]",
        destructive:
          "bg-gradient-to-b from-[#ef4444] to-[#dc2626] text-destructive-foreground shadow-[0_2px_10px_-2px_rgba(220,38,38,0.4)] hover:brightness-105 active:scale-[0.98]",
        outline:
          "border border-border bg-card text-foreground shadow-2xs hover:border-primary/40 hover:bg-accent/35 hover:text-primary active:scale-[0.98]",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 active:scale-[0.98]",
        ghost: "text-foreground hover:bg-secondary/80",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        /* Minimum 48px tap height on mobile for easy thumb reach */
        default: "min-h-12 px-5 py-3",
        sm: "min-h-10 rounded-lg px-3.5 py-2 text-sm",
        lg: "min-h-14 rounded-2xl px-7 py-3.5 text-lg",
        icon: "h-12 w-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
