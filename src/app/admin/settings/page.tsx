import Link from "next/link";
import {
  Download,
  Layers,
  Trash2,
  Building2,
  Clock,
  UserCheck,
  HeartHandshake,
  Banknote,
} from "lucide-react";
import { deleteBatchAction, deleteClassAction } from "@/actions/admin";
import {
  CenterProfileForm,
  CreateBatchForm,
  CreateClassForm,
} from "@/components/admin/settings-forms";
import { ConfirmSubmitButton } from "@/components/design-system/confirm-submit-button";
import { EmptyState } from "@/components/design-system/empty-state";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireRole } from "@/lib/auth/guards";
import { formatLocalBangladeshPhone } from "@/lib/phone";
import { getCenterProfile, listClassesAndBatches } from "@/services/admin";

export default async function AdminSettingsPage() {
  const { user, membership } = await requireRole(["admin"]);
  const [center, { classes, batches }] = await Promise.all([
    getCenterProfile(membership.centerId),
    listClassesAndBatches(membership.centerId),
  ]);

  return (
    <AppShell
      role="admin"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">
              সেন্টার, শ্রেণি ও ব্যাচ ব্যবস্থাপনা
            </h1>
            <p className="text-sm text-muted-foreground">
              প্রথমে শ্রেণি ও ব্যাচ তৈরি করুন, তারপর শিক্ষক ও শিক্ষার্থী যুক্ত
              করুন।
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/fees">
                <Banknote className="h-4 w-4" aria-hidden="true" />
                <span>মাসিক বেতন</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/teachers">
                <UserCheck className="h-4 w-4" aria-hidden="true" />
                <span>শিক্ষক</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/guardians">
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                <span>অভিভাবক</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* 1. Center Profile */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-primary">
              <Building2 className="h-5 w-5" aria-hidden="true" />
              <CardTitle>কোচিং সেন্টারের তথ্য</CardTitle>
            </div>
            <CardDescription>
              অভিভাবক ও শিক্ষকদের স্ক্রিনে এই নাম ও যোগাযোগের তথ্য দেখা যাবে।
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CenterProfileForm
              defaultName={center?.name ?? membership.centerName}
              defaultPhone={
                center?.phone ? formatLocalBangladeshPhone(center.phone) : ""
              }
              defaultAddress={center?.address ?? ""}
            />
          </CardContent>
        </Card>

        {/* 2. Classes */}
        <Card>
          <CardHeader>
            <CardTitle>শ্রেণি ব্যবস্থাপনা</CardTitle>
            <CardDescription>
              আপনার কোচিংয়ে যেসব শ্রেণির ক্লাস হয় সেগুলো যুক্ত করুন।
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <CreateClassForm />

            {classes.length === 0 ? (
              <EmptyState
                icon={Layers}
                title="এখনো কোনো শ্রেণি যোগ করা হয়নি"
                description="উপরের ফর্ম থেকে প্রথম শ্রেণি (যেমন: নবম শ্রেণি) যোগ করুন।"
              />
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {classes.map((cls) => (
                  <div
                    key={cls.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3"
                  >
                    <span className="font-bold text-foreground">{cls.name}</span>
                    <form action={deleteClassAction}>
                      <input type="hidden" name="classId" value={cls.id} />
                      <ConfirmSubmitButton
                        confirmMessage={`"${cls.name}" শ্রেণিটি মুছে ফেলতে চান? (সক্রিয় শিক্ষার্থী থাকলে শ্রেণি মুছা যাবে না)`}
                        variant="ghost"
                        size="sm"
                        className="text-status-absent-fg hover:bg-status-absent-bg"
                        aria-label={`${cls.name} মুছুন`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </ConfirmSubmitButton>
                    </form>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 3. Batches */}
        <Card>
          <CardHeader>
            <CardTitle>ব্যাচ ব্যবস্থাপনা</CardTitle>
            <CardDescription>
              ক্লাসের শেষের সময় দিলে শিক্ষকদের হাজিরা এডিট করার সময়সীমা
              স্বয়ংক্রিয়ভাবে নির্ধারিত হবে।
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <CreateBatchForm classes={classes} />

            {batches.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="এখনো কোনো ব্যাচ তৈরি হয়নি"
                description="শ্রেণি নির্বাচন করে প্রথম ব্যাচ তৈরি করুন।"
              />
            ) : (
              <div className="space-y-2.5">
                {batches.map((batch) => (
                  <div
                    key={batch.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3.5"
                  >
                    <div>
                      <p className="font-bold text-foreground">
                        {batch.className} — {batch.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {batch.defaultStartTime && batch.defaultEndTime
                          ? `সময়: ${batch.defaultStartTime.slice(0, 5)} – ${batch.defaultEndTime.slice(0, 5)}`
                          : "ক্লাসের সময় নির্ধারিত নয়"}
                        {batch.scheduleNote ? ` • ${batch.scheduleNote}` : ""}
                      </p>
                    </div>
                    <form action={deleteBatchAction}>
                      <input type="hidden" name="batchId" value={batch.id} />
                      <ConfirmSubmitButton
                        confirmMessage={`"${batch.className} — ${batch.name}" ব্যাচটি মুছে ফেলতে চান? (সক্রিয় শিক্ষার্থী থাকলে ব্যাচ মুছা যাবে না)`}
                        variant="ghost"
                        size="sm"
                        className="text-status-absent-fg hover:bg-status-absent-bg"
                        aria-label={`${batch.name} মুছুন`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </ConfirmSubmitButton>
                    </form>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 4. 1-Click Data Backup */}
        <Card id="backup">
          <CardHeader>
            <CardTitle>ডাটা ব্যাকআপ ডাউনলোড</CardTitle>
            <CardDescription>
              আপনার সেন্টারের শ্রেণি, ব্যাচ, শিক্ষক, শিক্ষার্থী ও অভিভাবকের
              তথ্য যেকোনো সময় JSON ফাইল হিসেবে সংরক্ষণ করুন।
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <a href="/api/admin/backup" download>
                <Download className="h-5 w-5" aria-hidden="true" />
                <span>ব্যাকআপ ডাউনলোড করুন (JSON)</span>
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
