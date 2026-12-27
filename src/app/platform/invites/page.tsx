import { desc, eq } from "drizzle-orm";
import { Ban, LogOut, ShieldCheck, Ticket, Trash2 } from "lucide-react";
import {
  deleteInviteCodeAction,
  isPlatformAdminSession,
  platformLogoutAction,
  revokeInviteCodeAction,
} from "@/actions/platform";
import { EmptyState } from "@/components/design-system/empty-state";
import { StatusBadge } from "@/components/design-system/status-badge";
import {
  CopyInviteButton,
  CreateInviteForm,
  PlatformLoginForm,
} from "@/components/platform/invite-manager";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDb, schema } from "@/db";
import { formatBanglaDate, toBanglaDigits } from "@/lib/bangla";

export const dynamic = "force-dynamic";

export default async function PlatformInvitesPage() {
  const authorized = await isPlatformAdminSession();

  if (!authorized) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <ShieldCheck className="h-7 w-7" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl font-extrabold">
              কোচিংওএস প্ল্যাটফর্ম মালিক প্যানেল
            </CardTitle>
            <CardDescription>
              নতুন কোচিং সেন্টারের জন্য এককালীন আমন্ত্রণ কোড তৈরি ও পরিচালনা
              করতে প্রবেশ করুন।
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PlatformLoginForm />
          </CardContent>
        </Card>
      </div>
    );
  }

  const db = getDb();
  const invites = await db
    .select({
      id: schema.centerInvites.id,
      code: schema.centerInvites.code,
      note: schema.centerInvites.note,
      expiresAt: schema.centerInvites.expiresAt,
      usedAt: schema.centerInvites.usedAt,
      revokedAt: schema.centerInvites.revokedAt,
      createdAt: schema.centerInvites.createdAt,
      usedByCenterName: schema.coachingCenters.name,
    })
    .from(schema.centerInvites)
    .leftJoin(
      schema.coachingCenters,
      eq(schema.centerInvites.usedByCenterId, schema.coachingCenters.id),
    )
    .orderBy(desc(schema.centerInvites.createdAt))
    .limit(50);

  const appBase = (
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ).replace(/\/+$/, "");
  const now = new Date();

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-extrabold text-foreground">
                প্ল্যাটফর্ম আমন্ত্রণ কোড
              </p>
              <p className="text-xs text-muted-foreground">
                প্রতিটি কোড = ১টি কোচিং সেন্টার
              </p>
            </div>
          </div>

          <form action={platformLogoutAction}>
            <Button type="submit" variant="outline" size="sm">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>লগআউট</span>
            </Button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
        <Card>
          <CardHeader>
            <CardTitle>নতুন এককালীন আমন্ত্রণ কোড তৈরি করুন</CardTitle>
            <CardDescription>
              প্রতিটি কোচিং সেন্টারের জন্য আলাদা কোড বানান এবং হোয়াটসঅ্যাপে
              পাঠান। একবার ব্যবহৃত হলেই কোডটি অটো বন্ধ হয়ে যাবে।
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateInviteForm />
          </CardContent>
        </Card>

        <section aria-label="কোডের তালিকা" className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            তৈরিকৃত কোডসমূহ ({toBanglaDigits(invites.length)}টি)
          </h2>

          {invites.length === 0 ? (
            <EmptyState
              icon={Ticket}
              title="এখনো কোনো আমন্ত্রণ কোড তৈরি করা হয়নি"
              description="উপরের ফর্ম থেকে প্রথম কোচিং সেন্টারের জন্য একটি কোড তৈরি করুন।"
            />
          ) : (
            <div className="space-y-3">
              {invites.map((inv) => {
                const isUsed = inv.usedAt !== null;
                const isRevoked = inv.revokedAt !== null;
                const isExpired =
                  !isUsed &&
                  !isRevoked &&
                  inv.expiresAt !== null &&
                  inv.expiresAt < now;
                const isAvailable = !isUsed && !isRevoked && !isExpired;
                const signupUrl = `${appBase}/signup?code=${encodeURIComponent(inv.code)}`;

                return (
                  <Card key={inv.id}>
                    <CardContent className="pt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-secondary px-2.5 py-1 font-mono text-base font-extrabold tracking-wider text-foreground">
                            {inv.code}
                          </span>
                          {isUsed ? (
                            <StatusBadge status="present" labelOverride="ব্যবহৃত" />
                          ) : isRevoked ? (
                            <StatusBadge status="absent" labelOverride="বাতিল" />
                          ) : isExpired ? (
                            <StatusBadge
                              status="locked"
                              labelOverride="মেয়াদোত্তীর্ণ"
                            />
                          ) : (
                            <StatusBadge
                              status="pending"
                              labelOverride="অব্যবহৃত"
                            />
                          )}
                        </div>
                        {inv.note ? (
                          <p className="text-sm font-semibold text-foreground">
                            {inv.note}
                          </p>
                        ) : null}
                        <p className="text-xs text-muted-foreground">
                          তৈরি: {formatBanglaDate(inv.createdAt)}
                          {inv.usedByCenterName
                            ? ` • ব্যবহার করেছে: ${inv.usedByCenterName}`
                            : inv.expiresAt
                              ? ` • মেয়াদ: ${formatBanglaDate(inv.expiresAt)}`
                              : ""}
                        </p>
                      </div>

                      {!isUsed ? (
                        <div className="flex flex-wrap items-center gap-2">
                          {isAvailable ? (
                            <>
                              <CopyInviteButton
                                code={inv.code}
                                signupUrl={signupUrl}
                                note={inv.note}
                              />
                              <form action={revokeInviteCodeAction}>
                                <input
                                  type="hidden"
                                  name="inviteId"
                                  value={inv.id}
                                />
                                <Button
                                  type="submit"
                                  size="sm"
                                  variant="ghost"
                                  className="text-status-pending-fg hover:bg-status-pending-bg"
                                >
                                  <Ban className="h-4 w-4" aria-hidden="true" />
                                  <span>বাতিল</span>
                                </Button>
                              </form>
                            </>
                          ) : null}

                          <form action={deleteInviteCodeAction}>
                            <input type="hidden" name="inviteId" value={inv.id} />
                            <Button
                              type="submit"
                              size="sm"
                              variant="ghost"
                              className="text-status-absent-fg hover:bg-status-absent-bg"
                              aria-label={`${inv.code} মুছুন`}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                              <span>মুছুন</span>
                            </Button>
                          </form>
                        </div>
                      ) : null}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
