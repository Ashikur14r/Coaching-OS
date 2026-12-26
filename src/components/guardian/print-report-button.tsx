"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintReportButton() {
  return (
    <Button
      type="button"
      onClick={() => window.print()}
      className="no-print"
      size="default"
    >
      <Printer className="h-5 w-5" aria-hidden="true" />
      <span>প্রিন্ট / PDF সংরক্ষণ করুন</span>
    </Button>
  );
}
