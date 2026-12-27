"use client";

import { useMemo, useState } from "react";
import { toBanglaDigits } from "@/lib/bangla";

interface DateInputBDProps {
  id?: string;
  name: string;
  defaultValue: string; // YYYY-MM-DD
  required?: boolean;
}

const MONTHS_DDMM = [
  { value: "01", label: "০১ (জানু)" },
  { value: "02", label: "০২ (ফেব্রু)" },
  { value: "03", label: "০৩ (মার্চ)" },
  { value: "04", label: "০৪ (এপ্রিল)" },
  { value: "05", label: "০৫ (মে)" },
  { value: "06", label: "০৬ (জুন)" },
  { value: "07", label: "০৭ (জুলাই)" },
  { value: "08", label: "০৮ (আগস্ট)" },
  { value: "09", label: "০৯ (সেপ্টে)" },
  { value: "10", label: "১০ (অক্টো)" },
  { value: "11", label: "১১ (নভে)" },
  { value: "12", label: "১২ (ডিসে)" },
] as const;

/**
 * Bangladesh-standard DD-MM-YYYY date selector (never flips to US MM/DD/YYYY).
 * Emits standard `YYYY-MM-DD` via hidden input so server validation stays ISO-clean.
 */
export function DateInputBD({
  id,
  name,
  defaultValue,
  required = false,
}: DateInputBDProps) {
  const [initY, initM, initD] = /^\d{4}-\d{2}-\d{2}$/.test(defaultValue)
    ? defaultValue.split("-")
    : ["2026", "01", "01"];

  const [year, setYear] = useState(initY ?? "2026");
  const [month, setMonth] = useState(initM ?? "01");
  const [day, setDay] = useState(initD ?? "01");

  const maxDay = useMemo(() => {
    const y = Number.parseInt(year, 10);
    const m = Number.parseInt(month, 10);
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }, [year, month]);

  const safeDay = useMemo(() => {
    const d = Number.parseInt(day, 10);
    return String(Math.min(Math.max(1, d), maxDay)).padStart(2, "0");
  }, [day, maxDay]);

  const baseYear = Number.parseInt(initY ?? "2026", 10);
  const yearOptions = [baseYear - 1, baseYear, baseYear + 1].map(String);
  const dayOptions = Array.from({ length: maxDay }, (_, idx) =>
    String(idx + 1).padStart(2, "0"),
  );

  const isoValue = `${year}-${month}-${safeDay}`;

  return (
    <div className="grid grid-cols-3 gap-1.5">
      <input type="hidden" name={name} value={isoValue} required={required} />

      <select
        id={id}
        aria-label="দিন (DD)"
        value={safeDay}
        onChange={(e) => setDay(e.target.value)}
        className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-2 text-center text-sm sm:text-base font-bold text-foreground focus-visible:border-primary focus-visible:outline-none"
      >
        {dayOptions.map((d) => (
          <option key={d} value={d}>
            {toBanglaDigits(d)}
          </option>
        ))}
      </select>

      <select
        aria-label="মাস (MM)"
        value={month}
        onChange={(e) => setMonth(e.target.value)}
        className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-1.5 text-center text-sm sm:text-base font-bold text-foreground focus-visible:border-primary focus-visible:outline-none"
      >
        {MONTHS_DDMM.map((m) => (
          <option key={m.value} value={m.value}>
            {m.label}
          </option>
        ))}
      </select>

      <select
        aria-label="বছর (YYYY)"
        value={year}
        onChange={(e) => setYear(e.target.value)}
        className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-1.5 text-center text-sm sm:text-base font-bold text-foreground focus-visible:border-primary focus-visible:outline-none"
      >
        {yearOptions.map((y) => (
          <option key={y} value={y}>
            {toBanglaDigits(y)}
          </option>
        ))}
      </select>
    </div>
  );
}
