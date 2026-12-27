"use client";

import { useRef, useState } from "react";
import { Calendar } from "lucide-react";

interface DateInputBDProps {
  id?: string;
  name: string;
  defaultValue: string; // YYYY-MM-DD
  required?: boolean;
}

function formatDDMMYYYY(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split("-");
  return `${d}-${m}-${y}`;
}

/**
 * Native calendar popup date picker that ALWAYS displays `DD-MM-YYYY`
 * (e.g., `27-12-2026`) regardless of browser/OS locale, while submitting
 * standard `YYYY-MM-DD` to the server.
 */
export function DateInputBD({
  id,
  name,
  defaultValue,
  required = false,
}: DateInputBDProps) {
  const [value, setValue] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);

  function openCalendar() {
    const el = inputRef.current;
    if (!el) return;
    if (typeof el.showPicker === "function") {
      try {
        el.showPicker();
        return;
      } catch {
        // Fallback to focus/click on browsers without showPicker permission
      }
    }
    el.focus();
    el.click();
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={openCalendar}
        aria-label="তারিখ নির্বাচন করুন"
        className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border-2 border-input bg-card px-4 py-2.5 text-base font-semibold text-foreground shadow-2xs transition-colors hover:border-primary/60 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
      >
        <span className="tabular-nums tracking-wide">
          {formatDDMMYYYY(value)}
        </span>
        <Calendar
          className="h-5 w-5 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      </button>

      {/* Native calendar input kept accessible & interactive for all mobile/desktop browsers */}
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="date"
        value={value}
        required={required}
        onChange={(e) => setValue(e.target.value)}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
      />
    </div>
  );
}
