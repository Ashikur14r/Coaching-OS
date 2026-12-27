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
      <header className="sticky top-0 z-20 border-b border-border/75 bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#128a80] to-[#0b5d56] text-primary-foreground shadow-[0_4px_12px_-3px_rgba(15,118,110,0.45)]">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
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

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6 sm:py-14">
        {/* Hero Card */}
        <Card className="relative overflow-hidden border-primary/20 bg-gradient-to-br from-card via-card to-accent/45 shadow-[0_12px_36px_-14px_rgba(15,118,110,0.18)]">
          <CardHeader className="space-y-4 p-6 sm:p-8">
            <StatusBadge
              status="active"
              labelOverride="ছোট কোচিং সেন্টার ও প্রাইভেট ব্যাচের জন্য সহজ বাংলা অ্যাপ"
            />
            <CardTitle className="text-3xl sm:text-4xl font-extrabold leading-[1.25] tracking-tight text-foreground">
              হাজিরা, পরীক্ষার ফল, মাসিক বেতন ও অভিভাবক যোগাযোগ — সব এক জায়গায়
            </CardTitle>
            <CardDescription className="max-w-2xl text-base sm:text-lg text-foreground/75 leading-relaxed">
              খাতা-কলমের ঝামেলা ছাড়াই শিক্ষার্থীর প্রতিদিনের হাজিরা, পরীক্ষার
              নম্বর, মাসিক বেতন এবং অগ্রগতি প্রতিবেদন সরাসরি অভিভাবকের মোবাইলে
              পৌঁছে দিন।
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 px-6 pb-6 sm:flex-row sm:px-8 sm:pb-8">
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
        <section aria-label="ব্যবহারকারীর ভূমিকা" className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold tracking-tight text-foreground">
              সবার জন্য আলাদা ও সহজ প্যানেল
            </h2>
            <p className="text-sm text-muted-foreground">
              পরিচালক, শিক্ষক ও অভিভাবক — প্রত্যেকের জন্য প্রয়োজনীয় কাজগুলো একদম
              সহজ ভাষায় সাজানো।
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card className="transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-[0_10px_24px_-10px_rgba(15,118,110,0.16)]">
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary ring-1 ring-inset ring-primary/15">
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                </div>
                <CardTitle>{ROLE_LABELS_BN.admin}</CardTitle>
                <CardDescription>{ROLE_DESCRIPTIONS_BN.admin}</CardDescription>
              </CardHeader>
            </Card>

            <Card className="transition-all duration-150 hover:-translate-y-0.5 hover:border-status-present-border hover:shadow-[0_10px_24px_-10px_rgba(21,128,61,0.14)]">
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-status-present-bg text-status-present-fg ring-1 ring-inset ring-status-present-border/60">
                  <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
                </div>
                <CardTitle>{ROLE_LABELS_BN.teacher}</CardTitle>
                <CardDescription>
                  {ROLE_DESCRIPTIONS_BN.teacher}
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="transition-all duration-150 hover:-translate-y-0.5 hover:border-status-pending-border hover:shadow-[0_10px_24px_-10px_rgba(180,83,9,0.14)]">
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-status-pending-bg text-status-pending-fg ring-1 ring-inset ring-status-pending-border/60">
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
