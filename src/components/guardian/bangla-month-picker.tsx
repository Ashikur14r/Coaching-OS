"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toBanglaDigits } from "@/lib/bangla";

const BANGLA_MONTH_OPTIONS = [
  { value: "01", label: "জানুয়ারি" },
  { value: "02", label: "ফেব্রুয়ারি" },
  { value: "03", label: "মার্চ" },
  { value: "04", label: "এপ্রিল" },
  { value: "05", label: "মে" },
  { value: "06", label: "জুন" },
  { value: "07", label: "জুলাই" },
  { value: "08", label: "আগস্ট" },
  { value: "09", label: "সেপ্টেম্বর" },
  { value: "10", label: "অক্টোবর" },
  { value: "11", label: "নভেম্বর" },
  { value: "12", label: "ডিসেম্বর" },
] as const;

interface BanglaMonthPickerProps {
  actionPath: string;
  studentId?: string;
  currentYearMonth: string; // YYYY-MM
  label?: string;
}

/**
 * Pure Bangla Month & Year selector replacing English native `<input type="month">`.
 */
export function BanglaMonthPicker({
  actionPath,
  studentId,
  currentYearMonth,
  label = "মাস নির্বাচন করুন",
}: BanglaMonthPickerProps) {
  const [initYear, initMonth] = currentYearMonth.split("-");
  const baseYear = Number.parseInt(initYear ?? "2026", 10);
  const [selectedYear, setSelectedYear] = useState(initYear ?? "2026");
  const [selectedMonth, setSelectedMonth] = useState(initMonth ?? "01");

  const yearOptions = [baseYear - 1, baseYear, baseYear + 1].map(String);

  return (
    <form
      method="GET"
      action={actionPath}
      className="flex flex-wrap items-end gap-2.5"
    >
      {studentId ? (
        <input type="hidden" name="student" value={studentId} />
      ) : null}
      <input
        type="hidden"
        name="month"
        value={`${selectedYear}-${selectedMonth}`}
      />

      <div className="space-y-1.5">
        <Label htmlFor="bn-month-select">{label}</Label>
        <div className="flex gap-2">
          <select
            id="bn-month-select"
            aria-label="মাস"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="flex min-h-12 rounded-xl border-2 border-input bg-card px-3.5 text-base font-semibold text-foreground focus-visible:border-primary focus-visible:outline-none"
          >
            {BANGLA_MONTH_OPTIONS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            aria-label="বছর"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="flex min-h-12 rounded-xl border-2 border-input bg-card px-3.5 text-base font-semibold text-foreground focus-visible:border-primary focus-visible:outline-none"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {toBanglaDigits(y)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Button type="submit" variant="secondary">
        দেখুন
      </Button>
    </form>
  );
}
