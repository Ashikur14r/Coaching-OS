import { KeyRound } from "lucide-react";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { LogoutButton } from "@/components/auth/logout-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAuth } from "@/lib/auth/guards";

export default async function ChangePasswordPage() {
  const user = await requireAuth();

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary shadow-xs">
            <KeyRound className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            নতুন পাসওয়ার্ড সেট করুন
          </h1>
          <p className="text-sm text-muted-foreground">
            স্বাগতম, {user.fullName}। নিরাপত্তার জন্য নিজের পছন্দের একটি নতুন
            পাসওয়ার্ড দিন।
          </p>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-lg">পাসওয়ার্ড পরিবর্তন</CardTitle>
              <LogoutButton />
            </div>
            <CardDescription>
              নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
