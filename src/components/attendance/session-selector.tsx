import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AccessibleBatch } from "@/services/attendance";

interface SessionSelectorProps {
  actionPath: string;
  batches: AccessibleBatch[];
  selectedBatchId: string;
  selectedDate: string;
  selectedSessionNumber: number;
}

export function SessionSelector({
  actionPath,
  batches,
  selectedBatchId,
  selectedDate,
  selectedSessionNumber,
}: SessionSelectorProps) {
  return (
    <Card>
      <CardContent className="pt-5">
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
            <Label htmlFor="att-date">তারিখ</Label>
            <Input
              id="att-date"
              name="date"
              type="date"
              defaultValue={selectedDate}
              required
            />
          </div>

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
        </form>
      </CardContent>
    </Card>
  );
}
