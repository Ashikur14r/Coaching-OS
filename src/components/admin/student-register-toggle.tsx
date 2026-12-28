"use client";

import { useState } from "react";
import Link from "next/link";
import { HeartHandshake, Plus, X } from "lucide-react";
import { CreateStudentForm } from "@/components/admin/student-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface StudentRegisterToggleProps {
  classes: Array<{ id: string; name: string }>;
  batches: Array<{ id: string; classId: string; name: string }>;
  todayIso: string;
  defaultOpen?: boolean;
}

export function StudentRegisterToggle({
  classes,
  batches,
  todayIso,
  defaultOpen = false,
}: StudentRegisterToggleProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">
            শিক্ষার্থী তালিকা
          </h1>
          <p className="text-sm text-muted-foreground">
            নাম বা রোল দিয়ে খুঁজুন, তথ্য হালনাগাদ করুন অথবা নতুন শিক্ষার্থী
            নিবন্ধন করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={isOpen ? "secondary" : "default"}
            size="sm"
            aria-expanded={isOpen}
            onClick={() => setIsOpen((prev) => !prev)}
          >
            {isOpen ? (
              <>
                <X className="h-4 w-4" aria-hidden="true" />
                <span>ফর্ম বন্ধ করুন</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>নতুন শিক্ষার্থী</span>
              </>
            )}
          </Button>

          <Button asChild variant="outline" size="sm">
            <Link href="/admin/guardians">
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
              <span>অভিভাবক যুক্ত করুন</span>
            </Link>
          </Button>
        </div>
      </div>

      {isOpen ? (
        <Card className="border-primary/25">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle>নতুন শিক্ষার্থী ভর্তি করুন</CardTitle>
                <CardDescription className="mt-1">
                  {batches.length === 0
                    ? "শিক্ষার্থী ভর্তি করার আগে ব্যবস্থাপনা পাতা থেকে শ্রেণি ও ব্যাচ তৈরি করুন।"
                    : "মূল তথ্যগুলো পূরণ করে এক ক্লিকে শিক্ষার্থী নিবন্ধন করুন।"}
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                aria-label="ভর্তি ফর্ম বন্ধ করুন"
                className="h-9 px-2.5 text-muted-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <CreateStudentForm
              classes={classes}
              batches={batches}
              todayIso={todayIso}
            />
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
