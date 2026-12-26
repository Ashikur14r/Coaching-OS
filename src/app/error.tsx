"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // Log error digest server/client side without leaking sensitive details to UI
    console.error("Application error boundary caught:", error.digest ?? error.name);
  }, [error]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md p-6 text-center space-y-4">
        <div
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-status-absent-bg text-status-absent-fg"
          aria-hidden="true"
        >
          <AlertTriangle className="h-8 w-8" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-bold text-foreground">
            কিছু একটা সমস্যা হয়েছে
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            সংযোগ বা সিস্টেমে সাময়িক ত্রুটি দেখা দিয়েছে। অনুগ্রহ করে আবার চেষ্টা
            করুন।
          </p>
        </div>
        <Button onClick={reset} className="w-full">
          <RotateCcw className="h-5 w-5" aria-hidden="true" />
          <span>আবার চেষ্টা করুন</span>
        </Button>
      </Card>
    </div>
  );
}
