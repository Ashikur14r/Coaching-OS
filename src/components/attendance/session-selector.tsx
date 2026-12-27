"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DateInputBD } from "@/components/ui/date-input-bd";
import { Label } from "@/components/ui/label";
import type { AccessibleBatch } from "@/services/attendance";

interface SessionSelectorProps {
  actionPath: string;
  batches: AccessibleBatch[];
  selectedBatchId: string;
  selectedDate: string;
  selectedSessionNumber: number;
}

/**
 * Clean batch & date selector.
 * Defaults automatically to Session 1 so teachers are never burdened with
 * session numbers on normal 1-class-per-day schedules. Optional toggle reveals
 * 2nd/3rd session selection only when a batch has multiple classes on the same day.
 */
export function SessionSelector({
  actionPath,
  batches,
  selectedBatchId,
  selectedDate,
  selectedSessionNumber,
}: SessionSelectorProps) {
  const [showMultiSession, setShowMultiSession] = useState(
    selectedSessionNumber > 1,
  );

  return (
    <Card>
      <CardContent className="pt-5 space-y-3">
        <form
          method="GET"
          action={actionPath}
          className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end"
        >
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="att-batch">ব্যাচ নির্বাচন করুন</Label>
            <select
              id="att-batch"
              name="batch"
              defaultValue={selectedBatchId}
              required
              className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base text-foreground focus-visible:border-primary focus-visible:outline-none"
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.className} — {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="att-date">তারিখ (দিন-মাস-বছর)</Label>
            <DateInputBD
              id="att-date"
              name="date"
              defaultValue={selectedDate}
              required
            />
          </div>

          {showMultiSession ? (
            <div className="flex gap-2">
              <div className="w-24 space-y-1.5">
                <Label htmlFor="att-session">সেশন</Label>
                <select
                  id="att-session"
                  name="session"
                  defaultValue={String(selectedSessionNumber)}
                  className="flex min-h-12 w-full rounded-xl border-2 border-input bg-card px-2.5 text-base text-foreground"
                >
                  <option value="1">১ম</option>
                  <option value="2">২য়</option>
                  <option value="3">৩য়</option>
                </select>
              </div>
              <Button type="submit" className="mt-auto flex-1">
                দেখুন
              </Button>
            </div>
          ) : (
            <>
              <input type="hidden" name="session" value="1" />
              <Button type="submit" className="w-full">
                তালিকা দেখুন
              </Button>
            </>
          )}
        </form>

        {!showMultiSession ? (
          <button
            type="button"
            onClick={() => setShowMultiSession(true)}
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>একই দিনে এই ব্যাচের ২য় ক্লাস সেশন নিতে চান?</span>
          </button>
        ) : null}
      </CardContent>
    </Card>
  );
}
