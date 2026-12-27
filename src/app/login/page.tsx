import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Check, GraduationCap } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getRoleHomePath } from "@/lib/auth/guards";
import { getCurrentSession } from "@/lib/auth/session";

export default async function LoginPage() {
  const session = await getCurrentSession();
  if (session?.activeMembership) {
    redirect(getRoleHomePath(session.activeMembership.role));
  }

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
              সহজ বাংলা কোচিং ব্যবস্থাপনা
            </span>
          </div>
        </Link>

        <div className="space-y-6 max-w-md">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#f6d086] ring-1 ring-inset ring-white/15">
            পরিচালক • শিক্ষক • অভিভাবক
          </p>
          <h2 className="text-3xl font-extrabold leading-snug tracking-tight">
            প্রতিদিনের হাজিরা, পরীক্ষার ফল ও মাসিক বেতন — একদম হাতের মুঠোয়।
          </h2>
          <ul className="space-y-3 text-sm font-medium text-[#d4e7e3]">
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[#e5a93c] shrink-0" aria-hidden="true" />
              <span>১ মিনিটে ব্যাচের হাজিরা ও তাৎক্ষণিক সারাংশ</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[#e5a93c] shrink-0" aria-hidden="true" />
              <span>অভিভাবকদের জন্য প্রিন্টযোগ্য মাসিক অগ্রগতি রিপোর্ট</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[#e5a93c] shrink-0" aria-hidden="true" />
              <span>সহজ মাসিক বেতন ও বকেয়ার হিসাব</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-[#95bbb4]">
          আপনার কোচিং সেন্টারের সব তথ্য নিরাপদে সংরক্ষিত থাকে।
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
              স্বাগতম, লগইন করুন
            </h1>
            <p className="text-sm text-muted-foreground">
              কোচিং সেন্টার থেকে পাওয়া মোবাইল নম্বর (বা ইমেইল) ও পাসওয়ার্ড দিয়ে
              প্রবেশ করুন।
            </p>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">অ্যাকাউন্ট তথ্য</CardTitle>
              <CardDescription>
                পরিচালক, শিক্ষক ও অভিভাবক — সবাই একই জায়গা থেকে লগইন করবেন।
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LoginForm />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
