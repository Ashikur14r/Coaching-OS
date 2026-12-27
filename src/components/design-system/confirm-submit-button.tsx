"use client";

import type { ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";

interface ConfirmSubmitButtonProps extends Omit<ButtonProps, "type"> {
  confirmMessage: string;
  children: ReactNode;
}

/**
 * Protects destructive form actions (delete class/batch/student, unlink guardian)
 * from accidental mobile thumb taps with a clear Bangla confirmation dialog.
 */
export function ConfirmSubmitButton({
  confirmMessage,
  children,
  onClick,
  ...props
}: ConfirmSubmitButtonProps) {
  return (
    <Button
      type="submit"
      onClick={(e) => {
        if (!window.confirm(confirmMessage)) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      {...props}
    >
      {children}
    </Button>
  );
}
