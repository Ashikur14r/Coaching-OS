import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Award,
  Banknote,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  ShieldCheck,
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
    <div className="min-h-dvh bg-white text-foreground flex flex-col">
      {/* Translucent Apple Navigation Bar */}
      <header className="glass-bar sticky top-0 z-30 border-b border-black/[0.06]">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="tactile flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-gradient-to-br from-[#4f46e5] to-[#3730a3] text-white shadow-xs">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="flex flex-col leading-tight">
              <span className="text-[16px] font-bold tracking-[-0.02em]">CoachingOS</span>
              <span className="text-xs text-muted-foreground">কোচিংওএস</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="min-h-9 px-3.5 text-[13px]">
              <Link href="/signup">নতুন সেন্টার</Link>
            </Button>
            <Button asChild size="sm" className="min-h-9 px-4 text-[13px]">
              <Link href="/login">লগইন</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Serene Centered Apple Hero with Whisper-Light Radial-Faded Dot Texture */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(rgba(67, 56, 202, 0.14) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
              maskImage:
                "radial-gradient(ellipse 72% 68% at 50% 38%, black 30%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 72% 68% at 50% 38%, black 30%, transparent 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-indigo-50/55 to-transparent"
          />

          <div className="relative mx-auto max-w-4xl px-4 pt-14 pb-12 text-center sm:px-6 sm:pt-20 sm:pb-16">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1 text-xs font-semibold text-muted-foreground ring-1 ring-inset ring-slate-900/[0.08] shadow-2xs">
              ছোট কোচিং সেন্টার ও প্রাইভেট ব্যাচের জন্য সহজ বাংলা অ্যাপ
            </p>

            <h1 className="mx-auto mt-5 max-w-3xl text-balance text-3xl sm:text-5xl font-bold leading-[1.26] text-foreground">
              হাজিরা, পরীক্ষার ফল ও বেতন।
              <span className="block font-semibold mt-1.5 text-muted-foreground">
                <span className="text-primary">একদম সহজ</span>, সবার ফোনে।
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed">
              কয়েকটি ট্যাপেই ব্যাচের হাজিরা নিন, পরীক্ষার নম্বর লিখুন এবং মাসিক
              বেতনের হিসাব রাখুন।
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/login">অ্যাকাউন্টে লগইন করুন</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full sm:w-auto bg-white"
              >
                <Link href="/signup">
                  <span>নতুন কোচিং সেন্টার খুলুন</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Concentric Frosted Showcase Canvas */}
        <section className="bg-[#f6f8fc] py-12 sm:py-16 border-y border-slate-900/[0.06]">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="rounded-[28px] border border-black/[0.06] bg-white/75 p-2.5 sm:p-3 shadow-[0_20px_60px_-24px_rgba(0,0,0,0.12)] backdrop-blur-xl">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                {/* Attendance Sheet Mini-Window */}
                <div className="md:col-span-7 rounded-[20px] border border-black/[0.05] bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        নবম শ্রেণি — সকাল ব্যাচ
                      </p>
                      <h2 className="text-base font-bold tracking-[-0.015em]">
                        আজকের হাজিরা
                      </h2>
                    </div>
                    <span className="rounded-full bg-status-present-bg px-3 py-1 text-xs font-semibold text-status-present-fg">
                      জমা সম্পন্ন ✓
                    </span>
                  </div>

                  <div className="divide-y divide-black/[0.05] rounded-2xl border border-black/[0.05] bg-[#fbfbfd]">
                    <div className="flex items-center justify-between px-3.5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold tabular-nums text-muted-foreground">
                          ০১
                        </span>
                        <span className="text-sm font-semibold">
                          তানভীর আহমেদ
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-status-present-fg">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        উপস্থিত
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-3.5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold tabular-nums text-muted-foreground">
                          ০২
                        </span>
                        <span className="text-sm font-semibold">
                          নুসরাত জাহান
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-status-absent-fg">
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        অনুপস্থিত
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-3.5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold tabular-nums text-muted-foreground">
                          ০৩
                        </span>
                        <span className="text-sm font-semibold">
                          রাফিদুল ইসলাম
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-status-present-fg">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        উপস্থিত
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Stacked Bento Tiles */}
                <div className="md:col-span-5 flex flex-col gap-3">
                  <div className="flex-1 rounded-[20px] border border-black/[0.05] bg-white p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">
                        মাসিক বেতন • ডিসেম্বর
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-primary">
                        <Banknote className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="mt-4">
                      <p className="text-3xl font-extrabold tracking-[-0.03em] tabular-nums">
                        ৳৪২,৫০০
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        ৪২ জন পরিশোধিত • ৩ জন বাকি আছে
                      </p>
                    </div>
                  </div>

                  <div className="flex-1 rounded-[20px] border border-black/[0.05] bg-white p-5 flex flex-col justify-between">
                    <p className="text-xs font-medium text-muted-foreground">
                      অভিভাবক প্রতিবেদন
                    </p>
                    <div className="mt-3 space-y-1">
                      <p className="text-base font-bold tracking-[-0.015em]">
                        প্রিন্টযোগ্য মাসিক রিপোর্ট
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        প্রতি মাসের উপস্থিতি, পরীক্ষার নম্বর, শিক্ষকের মন্তব্য ও
                        বেতনের অবস্থা এক পাতায়।
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet 3-Column Role Bento */}
        <section
          aria-label="ব্যবহারকারীর ভূমিকা"
          className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 space-y-8"
        >
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.025em]">
              সবার জন্য আলাদা, পরিষ্কার প্যানেল
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              যার যেটুকু প্রয়োজন ঠিক সেটুকুই—কোনো অপ্রয়োজনীয় জটিলতা নেই।
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-[24px] bg-[#f6f8fc] border border-slate-900/[0.05] p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-primary shadow-2xs ring-1 ring-black/[0.04]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold tracking-[-0.015em]">
                {ROLE_LABELS_BN.admin}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {ROLE_DESCRIPTIONS_BN.admin}
              </p>
            </div>

            <div className="rounded-[24px] bg-[#f6f8fc] border border-slate-900/[0.05] p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-status-present-fg shadow-2xs ring-1 ring-black/[0.04]">
                <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold tracking-[-0.015em]">
                {ROLE_LABELS_BN.teacher}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {ROLE_DESCRIPTIONS_BN.teacher}
              </p>
            </div>

            <div className="rounded-[24px] bg-[#f6f8fc] border border-slate-900/[0.05] p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-status-pending-fg shadow-2xs ring-1 ring-black/[0.04]">
                <Award className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold tracking-[-0.015em]">
                {ROLE_LABELS_BN.guardian}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {ROLE_DESCRIPTIONS_BN.guardian}
              </p>
            </div>
          </div>

          {/* Minimal Closing CTA */}
          <div className="mt-12 rounded-[24px] border border-slate-900/[0.06] bg-[#f6f8fc] px-6 py-8 text-center space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-foreground">
                আপনার কোচিং সেন্টার ডিজিটাল করতে প্রস্তুত?
              </h2>
              <p className="text-sm text-muted-foreground">
                কোনো আলাদা অ্যাপ ইনস্টল ছাড়াই সরাসরি ফোনের ব্রাউজারে চালু করুন।
              </p>
            </div>
            <div className="flex flex-col items-center justify-center gap-2.5 sm:flex-row">
              <Button asChild size="default" className="w-full sm:w-auto">
                <Link href="/signup">
                  <span>নতুন কোচিং সেন্টার খুলুন</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="default"
                className="w-full sm:w-auto bg-white"
              >
                <Link href="/login">লগইন করুন</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/[0.06] bg-[#f6f8fc] py-6 text-center text-xs text-muted-foreground">
        <div className="mx-auto max-w-5xl px-4 text-balance">
          কোচিংওএস — কোচিং সেন্টার ও প্রাইভেট শিক্ষকদের সহজ বাংলা অ্যাপ
        </div>
      </footer>
    </div>
  );
}
