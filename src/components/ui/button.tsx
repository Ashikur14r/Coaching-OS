import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[15px] font-semibold transition-all duration-150 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25 disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 active:scale-[0.97]",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-b from-[#4f46e5] to-[#4338ca] text-primary-foreground shadow-[0_2px_10px_-2px_rgba(67,56,202,0.45)] hover:from-[#4338ca] hover:to-[#3730a3] hover:shadow-[0_4px_16px_-2px_rgba(67,56,202,0.48)]",
        destructive:
          "bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90",
        outline:
          "border border-black/[0.1] bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-secondary/70",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[#e3e3e8]",
        ghost: "text-foreground hover:bg-black/[0.05]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        /* Minimum 48px tap height on mobile for easy thumb reach */
        default: "min-h-12 px-6 py-2.5",
        sm: "min-h-10 px-4 py-2 text-sm",
        lg: "min-h-13 px-7 py-3 text-base",
        icon: "h-11 w-11",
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
