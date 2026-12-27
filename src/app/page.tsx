import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Building2,
  ClipboardCheck,
  GraduationCap,
  LogIn,
  Award,
  ShieldCheck,
} from "lucide-react";
import { StatusBadge } from "@/components/design-system/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getRoleHomePath } from "@/lib/auth/guards";
import { getCurrentSession } from "@/lib/auth/session";
import { ROLE_DESCRIPTIONS_BN, ROLE_LABELS_BN } from "@/types/roles";

export default async function HomePage() {
  const session = await getCurrentSession();
  if (session?.activeMembership) {
    redirect(getRoleHomePath(session.activeMembership.role));
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* Simple Top Bar */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </div>
            <span className="text-lg font-extrabold tracking-tight">
              কোচিংওএস
            </span>
          </div>

          <Button asChild size="sm">
            <Link href="/login">
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>লগইন</span>
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero Card */}
        <Card className="border-primary/20 bg-gradient-to-br from-card to-accent/30">
          <CardHeader className="space-y-3">
            <StatusBadge
              status="active"
              labelOverride="ছোট কোচিং সেন্টার ও প্রাইভেট ব্যাচের জন্য সহজ বাংলা অ্যাপ"
            />
            <CardTitle className="text-2xl sm:text-4xl font-extrabold leading-tight">
              হাজিরা, পরীক্ষার ফল ও অভিভাবক যোগাযোগ — সব এক জায়গায়
            </CardTitle>
            <CardDescription className="max-w-2xl text-base text-foreground/80">
              খাতা-কলমের ঝামেলা ছাড়াই শিক্ষার্থীর প্রতিদিনের হাজিরা, পরীক্ষার
              নম্বর এবং মাসিক অগ্রগতি সরাসরি অভিভাবকের মোবাইলে পৌঁছে দিন।
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/login">
                <LogIn className="h-5 w-5" aria-hidden="true" />
                <span>লগইন করুন</span>
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              <Link href="/signup">
                <Building2 className="h-5 w-5" aria-hidden="true" />
                <span>নতুন কোচিং সেন্টার খুলুন</span>
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Three Roles */}
        <section aria-label="ব্যবহারকারীর ভূমিকা" className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            সবার জন্য আলাদা ও সহজ প্যানেল
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                </div>
                <CardTitle>{ROLE_LABELS_BN.admin}</CardTitle>
                <CardDescription>{ROLE_DESCRIPTIONS_BN.admin}</CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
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
              <CardHeader>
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
      </main>
    </div>
  );
}
