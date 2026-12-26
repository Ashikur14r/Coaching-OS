import {
  ShieldCheck,
  ClipboardCheck,
  Users,
  GraduationCap,
  Award,
  Database,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StatCard } from "@/components/design-system/stat-card";
import { StatusBadge } from "@/components/design-system/status-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ROLE_DESCRIPTIONS_BN, ROLE_LABELS_BN } from "@/types/roles";

export default function HomePage() {
  return (
    <AppShell role="admin" centerName="কোচিংওএস">
      <div className="space-y-6">
        {/* Hero / Welcome Banner */}
        <Card className="border-primary/20 bg-gradient-to-br from-card to-accent/30">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge status="active" labelOverride="ফাউন্ডেশন প্রস্তুত" />
              <span className="text-xs font-semibold text-muted-foreground">
                ধাপ ১ • প্রজেক্ট ফাউন্ডেশন
              </span>
            </div>
            <CardTitle className="pt-2 text-2xl sm:text-3xl font-extrabold text-foreground">
              কোচিংওএস-এ স্বাগতম
            </CardTitle>
            <CardDescription className="text-base text-foreground/80">
              ছোট কোচিং সেন্টারের হাজিরা, পরীক্ষার ফল এবং অভিভাবক যোগাযোগের সহজ
              বাংলা ডিজিটাল ব্যবস্থা।
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Quick Architecture Overview Cards */}
        <section aria-label="মূল কাঠামো" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="ব্যবহারকারীর ভূমিকা"
            value="৩টি"
            helperText="পরিচালক, শিক্ষক ও অভিভাবক"
            icon={Users}
            tone="primary"
          />
          <StatCard
            label="ডাটাবেজ কাঠামো"
            value="১৮টি টেবিল"
            helperText="মাল্টি-টেন্যান্ট PostgreSQL + Drizzle"
            icon={Database}
            tone="present"
          />
          <StatCard
            label="নিরাপত্তা ও অডিট"
            value="সক্রিয়"
            helperText="সফট ডিলিট, RLS ও হাজিরা ইতিহাস"
            icon={ShieldCheck}
            tone="pending"
          />
        </section>

        {/* Role Experiences Preview */}
        <section aria-label="ভূমিকা পরিচিতি" className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            তিনটি আলাদা ব্যবহারকারীর অভিজ্ঞতা
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-3">
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
                  <GraduationCap className="h-6 w-6" aria-hidden="true" />
                </div>
                <CardTitle>{ROLE_LABELS_BN.admin}</CardTitle>
                <CardDescription>{ROLE_DESCRIPTIONS_BN.admin}</CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-status-present-bg text-status-present-fg">
                  <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
                </div>
                <CardTitle>{ROLE_LABELS_BN.teacher}</CardTitle>
                <CardDescription>
                  {ROLE_DESCRIPTIONS_BN.teacher}
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-status-pending-bg text-status-pending-fg">
                  <Award className="h-6 w-6" aria-hidden="true" />
                </div>
                <CardTitle>{ROLE_LABELS_BN.guardian}</CardTitle>
                <CardDescription>
                  {ROLE_DESCRIPTIONS_BN.guardian}
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </section>

        {/* Visual Status System Preview */}
        <Card>
          <CardHeader>
            <CardTitle>সহজ ভিজ্যুয়াল স্ট্যাটাস নির্দেশক</CardTitle>
            <CardDescription>
              শুধু রঙ নয়—প্রতিটি অবস্থার সাথে স্পষ্ট আইকন ও ছোট বাংলা লেখা থাকে,
              যাতে সবাই সহজেই বুঝতে পারেন।
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2.5">
            <StatusBadge status="present" />
            <StatusBadge status="absent" />
            <StatusBadge status="pending" />
            <StatusBadge status="locked" />
            <StatusBadge status="published" />
            <StatusBadge status="draft" />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
