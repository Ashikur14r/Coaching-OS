"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintReportButton() {
  return (
    <div className="no-print flex w-full flex-col items-stretch sm:w-auto sm:items-end gap-1.5">
      <Button
        type="button"
        onClick={() => window.print()}
        size="default"
        className="w-full sm:w-auto"
      >
        <Printer className="h-5 w-5" aria-hidden="true" />
        <span>PDF হিসেবে সেভ / প্রিন্ট করুন</span>
      </Button>
      <span className="text-center sm:text-right text-[11px] font-medium text-muted-foreground">
        ফোনে প্রিন্টার না থাকলেও Save as PDF বেছে সংরক্ষণ করতে পারবেন
      </span>
    </div>
  );
}
