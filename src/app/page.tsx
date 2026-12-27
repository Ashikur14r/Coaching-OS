import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  GraduationCap,
  LogIn,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getRoleHomePath } from "@/lib/auth/guards";
import { getCurrentSession } from "@/lib/auth/session";
import { ROLE_DESCRIPTIONS_BN, ROLE_LABELS_BN } from "@/types/roles";

export default async function HomePage() {
  const session = await getCurrentSession();
  if (session?.activeMembership) {
    redirect(getRoleHomePath(session.activeMembership.role));
  }

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col">
      {/* Editorial Top Bar */}
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#092e2b] text-[#f5f1e8] shadow-xs">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-foreground">
                কোচিংওএস
              </span>
              <span className="hidden sm:block text-[11px] font-semibold text-muted-foreground">
                সহজ বাংলা কোচিং ব্যবস্থাপনা
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href="/signup">নতুন সেন্টার</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/login">
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>লগইন</span>
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Asymmetrical Editorial Hero */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs sm:text-sm font-bold text-primary shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-[#d97706]" />
                <span>ছোট কোচিং ও প্রাইভেট ব্যাচের জন্য তৈরি</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold leading-[1.22] tracking-tight text-foreground">
                খাতা-কলম ছাড়াই{" "}
                <span className="relative inline-block text-primary">
                  হাজিরা, ফল ও বেতন
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-1 -z-10 h-3 rounded-sm bg-[#f6d086]/65"
                  />
                </span>{" "}
                — সরাসরি অভিভাবকের ফোনে
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed">
                প্রতিদিন ১ মিনিটে ব্যাচের হাজিরা নিন, পরীক্ষার নম্বর দিন, মাসিক
                বেতনের হিসাব রাখুন এবং প্রিন্টযোগ্য মাসিক অগ্রগতি প্রতিবেদন তৈরি
                করুন—কোনো জটিল সফটওয়্যার ট্রেনিং ছাড়াই।
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link href="/login">
                    <LogIn className="h-5 w-5" aria-hidden="true" />
                    <span>অ্যাকাউন্টে লগইন করুন</span>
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
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm font-semibold text-foreground/80">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                  ১০০% সহজ বাংলা ইন্টারফেস
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                  যেকোনো অ্যান্ড্রয়েড ফোনে দ্রুত চলে
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                  একক শিক্ষক ও কোচিং সেন্টার উভয়ের জন্য
                </span>
              </div>
            </div>

            {/* Right: Crafted Product Preview Board */}
            <div className="lg:col-span-5">
              <div className="bg-forest-surface relative rounded-3xl p-5 sm:p-6 shadow-[0_24px_48px_-20px_rgba(9,46,43,0.45)]">
                {/* Preview Header */}
                <div className="flex items-center justify-between text-[#f5f1e8] pb-4">
                  <div>
                    <p className="text-xs font-semibold text-[#b8d4cf]">
                      আজকের ক্লাস • নবম শ্রেণি (সকাল ব্যাচ)
                    </p>
                    <p className="text-base font-extrabold">
                      ১-ট্যাপ হাজিরা শিট
                    </p>
                  </div>
                  <span className="rounded-full bg-[#e5a93c]/20 px-3 py-1 text-xs font-bold text-[#f6d086] ring-1 ring-inset ring-[#e5a93c]/35">
                    জমা সম্পন্ন ✓
                  </span>
                </div>

                {/* Inner White Paper Attendance Preview */}
                <div className="rounded-2xl bg-card p-3.5 space-y-2.5 shadow-sm">
                  <div className="flex items-center justify-between rounded-xl border border-status-present-border bg-status-present-bg/40 px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-status-present-bg text-xs font-extrabold text-status-present-fg">
                        ০১
                      </span>
                      <span className="text-sm font-bold text-foreground">
                        তানভীর আহমেদ
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-status-present-fg">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      উপস্থিত
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-status-absent-border bg-status-absent-bg/45 px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-status-absent-bg text-xs font-extrabold text-status-absent-fg">
                        ০২
                      </span>
                      <span className="text-sm font-bold text-foreground">
                        নুসরাত জাহান
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-status-absent-fg">
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      অনুপস্থিত
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-status-present-border bg-status-present-bg/40 px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-status-present-bg text-xs font-extrabold text-status-present-fg">
                        ০৩
                      </span>
                      <span className="text-sm font-bold text-foreground">
                        রাফিদুল ইসলাম
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-status-present-fg">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      উপস্থিত
                    </span>
                  </div>
                </div>

                {/* Bottom Floating Fee & Report Strip */}
                <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-white/10 px-3.5 py-2.5 text-[#f5f1e8] backdrop-blur-xs ring-1 ring-inset ring-white/15">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#b8d4cf]">
                      <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>মাসিক বেতন</span>
                    </div>
                    <p className="mt-0.5 text-sm font-extrabold">
                      ৳১,০০০ • পরিশোধিত ✓
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 px-3.5 py-2.5 text-[#f5f1e8] backdrop-blur-xs ring-1 ring-inset ring-white/15">
                    <p className="text-[11px] font-semibold text-[#b8d4cf]">
                      অভিভাবক রিপোর্ট
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold">
                      মাসিক PDF প্রিন্ট রেডি
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Editorial 3-Step Strip */}
        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  শুরু করতে লাগে মাত্র ৫ মিনিট
                </p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground">
                  কীভাবে আপনার কোচিং ডিজিটাল করবেন
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
              <div className="md:pr-8 space-y-2">
                <span className="text-3xl font-extrabold text-primary/30 tabular-nums">
                  ০১
                </span>
                <h3 className="text-lg font-extrabold text-foreground">
                  ব্যাচ ও শিক্ষার্থী যুক্ত করুন
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  শ্রেণি, ব্যাচ, সময় এবং শিক্ষার্থীর রোল ও মাসিক বেতন একবার সেট
                  করে নিন।
                </p>
              </div>

              <div className="md:px-8 space-y-2">
                <span className="text-3xl font-extrabold text-primary/30 tabular-nums">
                  ০২
                </span>
                <h3 className="text-lg font-extrabold text-foreground">
                  প্রতিদিন ১ ট্যাপে হাজিরা ও নম্বর দিন
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  সবাই ডিফল্ট উপস্থিত থাকে—শুধু অনুপস্থিত শিক্ষার্থীর নামে ট্যাপ
                  করলেই কাজ শেষ।
                </p>
              </div>

              <div className="md:pl-8 space-y-2">
                <span className="text-3xl font-extrabold text-primary/30 tabular-nums">
                  ০৩
                </span>
                <h3 className="text-lg font-extrabold text-foreground">
                  অভিভাবক নিজেই সব দেখবেন
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  মোবাইল নম্বর দিয়ে ঢুকে অভিভাবক সন্তানের হাজিরা, পরীক্ষার ফল,
                  বেতন ও মাসিক রিপোর্ট দেখবেন।
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Three Roles with Distinct Left-Accent Editorial Cards */}
        <section
          aria-label="ব্যবহারকারীর ভূমিকা"
          className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 space-y-6"
        >
          <div className="max-w-xl space-y-1">
            <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
              তিনজনের জন্য তিন রকম সহজ প্যানেল
            </h2>
            <p className="text-sm text-muted-foreground">
              যার যেটুকু দরকার ঠিক সেটুকুই—কোনো অপ্রয়োজনীয় বাটন বা জটিলতা নেই।
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-border border-l-4 border-l-primary bg-card p-6 shadow-2xs space-y-2">
              <p className="text-xs font-bold text-primary">সেন্টার পরিচালনা</p>
              <h3 className="text-xl font-extrabold text-foreground">
                {ROLE_LABELS_BN.admin}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {ROLE_DESCRIPTIONS_BN.admin}
              </p>
            </div>

            <div className="rounded-2xl border border-border border-l-4 border-l-status-present-fg bg-card p-6 shadow-2xs space-y-2">
              <p className="text-xs font-bold text-status-present-fg">
                দৈনিক ক্লাস ও পরীক্ষা
              </p>
              <h3 className="text-xl font-extrabold text-foreground">
                {ROLE_LABELS_BN.teacher}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {ROLE_DESCRIPTIONS_BN.teacher}
              </p>
            </div>

            <div className="rounded-2xl border border-border border-l-4 border-l-[#d97706] bg-card p-6 shadow-2xs space-y-2">
              <p className="text-xs font-bold text-status-pending-fg">
                সন্তানের অগ্রগতি
              </p>
              <h3 className="text-xl font-extrabold text-foreground">
                {ROLE_LABELS_BN.guardian}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {ROLE_DESCRIPTIONS_BN.guardian}
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card/70 py-6 text-center text-xs font-medium text-muted-foreground">
        <div className="mx-auto max-w-6xl px-4">
          কোচিংওএস — বাংলাদেশের কোচিং সেন্টার ও প্রাইভেট শিক্ষকদের জন্য তৈরি
        </div>
      </footer>
    </div>
  );
}
