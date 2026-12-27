import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Check, GraduationCap } from "lucide-react";
import { OwnerSignupForm } from "@/components/auth/owner-signup-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getRoleHomePath } from "@/lib/auth/guards";
import { getCurrentSession } from "@/lib/auth/session";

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
    <div className="min-h-dvh bg-background grid grid-cols-1 lg:grid-cols-12">
      {/* Left Editorial Brand Panel (Desktop) */}
      <aside className="bg-forest-surface hidden lg:flex lg:col-span-5 flex-col justify-between p-10 text-[#f5f1e8]">
        <Link href="/" className="flex items-center gap-3 w-fit">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/12 text-[#f6d086] ring-1 ring-inset ring-white/20">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="block text-xl font-extrabold tracking-tight">
              কোচিংওএস
            </span>
            <span className="text-xs font-medium text-[#b8d4cf]">
              নতুন কোচিং সেন্টার নিবন্ধন
            </span>
          </div>
        </Link>

        <div className="space-y-6 max-w-md">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#f6d086] ring-1 ring-inset ring-white/15">
            মাত্র ১ মিনিটে শুরু করুন
          </p>
          <h2 className="text-3xl font-extrabold leading-snug tracking-tight">
            আপনার কোচিং বা প্রাইভেট ব্যাচের জন্য নিজস্ব ডিজিটাল সিস্টেম।
          </h2>
          <ul className="space-y-3 text-sm font-medium text-[#d4e7e3]">
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[#e5a93c] shrink-0" aria-hidden="true" />
              <span>যত খুশি শ্রেণি ও ব্যাচ সাজিয়ে নিন</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[#e5a93c] shrink-0" aria-hidden="true" />
              <span>শিক্ষক ও অভিভাবকদের অ্যাকাউন্ট ভেতর থেকেই তৈরি করুন</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[#e5a93c] shrink-0" aria-hidden="true" />
              <span>যেকোনো সময় ১ ক্লিকে সম্পূর্ণ ডাটা ব্যাকআপ নিন</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-[#95bbb4]">
          ইতিমধ্যে অ্যাকাউন্ট আছে? ডানপাশ থেকে সরাসরি লগইন করুন।
        </p>
      </aside>

      {/* Right Form Canvas */}
      <main className="lg:col-span-7 flex flex-col justify-center px-4 py-8 sm:px-8">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>মূল পাতায় ফিরুন</span>
            </Link>

            <div className="flex lg:hidden items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#092e2b] text-[#f5f1e8]">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-sm font-extrabold text-foreground">
                কোচিংওএস
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              নতুন কোচিং সেন্টার খুলুন
            </h1>
            <p className="text-sm text-muted-foreground">
              পরিচালকের তথ্য দিয়ে শুরু করুন—একক শিক্ষক হলে নিজের নামই সেন্টারের
              নাম হিসেবে দিতে পারেন।
            </p>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">পরিচালকের তথ্য</CardTitle>
              <CardDescription>
                শিক্ষক ও অভিভাবকদের অ্যাকাউন্ট আপনি ভেতর থেকে তৈরি করতে পারবেন।
              </CardDescription>
            </CardHeader>
            <CardContent>
              <OwnerSignupForm defaultInviteCode={defaultInviteCode} />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
