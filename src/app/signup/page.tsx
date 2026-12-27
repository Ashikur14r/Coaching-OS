import { redirect } from "next/navigation";
import { GraduationCap } from "lucide-react";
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
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <GraduationCap className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            নতুন কোচিং সেন্টার খুলুন
          </h1>
          <p className="text-sm text-muted-foreground">
            মাত্র ১ মিনিটে আপনার কোচিং সেন্টারের ডিজিটাল যাত্রা শুরু করুন
          </p>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">পরিচালকের তথ্য দিন</CardTitle>
            <CardDescription>
              শিক্ষক ও অভিভাবকদের অ্যাকাউন্ট আপনি ভেতর থেকে তৈরি করতে পারবেন।
            </CardDescription>
          </CardHeader>
          <CardContent>
            <OwnerSignupForm defaultInviteCode={defaultInviteCode} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
