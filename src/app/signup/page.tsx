import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, GraduationCap } from "lucide-react";
import { OwnerSignupForm } from "@/components/auth/owner-signup-form";
import { getRoleHomePath } from "@/lib/auth/guards";
import { getCurrentSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "নতুন কোচিং সেন্টার খুলুন — কোচিংওএস",
  robots: { index: false, follow: false },
};

interface SignupPageProps {
  searchParams: Promise<{ code?: string }>;
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const session = await getCurrentSession();
  if (session?.activeMembership) {
    redirect(getRoleHomePath(session.activeMembership.role));
  }
  const params = await searchParams;
  const defaultInviteCode = (params.code ?? "").trim().toUpperCase();

  return (
    <div className="min-h-dvh bg-[#f6f8fc] flex flex-col">
      <header className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="tactile inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-black/[0.04] hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>মূল পাতা</span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-12 pt-4">
        <div className="w-full max-w-[460px] rounded-[28px] border border-black/[0.06] bg-white p-6 sm:p-8 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.12)] space-y-6">
          <div className="flex flex-col items-center text-center space-y-2.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#4f46e5] to-[#3730a3] text-white shadow-[0_4px_14px_-2px_rgba(67,56,202,0.45)]">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-[-0.025em] text-foreground">
                নতুন কোচিং সেন্টার খুলুন
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                কয়েকটি সহজ ধাপেই শুরু করুন—শিক্ষক ও অভিভাবকদের অ্যাকাউন্ট ভেতর
                থেকেই বানাতে পারবেন
              </p>
            </div>
          </div>

          <OwnerSignupForm defaultInviteCode={defaultInviteCode} />
        </div>
      </main>
    </div>
  );
}
