"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";

export interface SubmitButtonProps extends ButtonProps {
  isPending?: boolean;
  pendingLabel?: string;
}

/**
 * Double-submit-protected action button with clear Bangla loading feedback.
 */
export function SubmitButton({
  isPending = false,
  pendingLabel = "অপেক্ষা করুন...",
  disabled,
  children,
  ...props
}: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      disabled={disabled || isPending}
      aria-busy={isPending}
      {...props}
    >
      {isPending ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <span>{pendingLabel}</span>
        </>
      ) : (
        children
      )}
    </Button>
  );
}
