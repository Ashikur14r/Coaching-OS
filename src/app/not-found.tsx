import Link from "next/link";
import { FileQuestion, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md p-6 text-center space-y-4">
        <div
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-muted-foreground"
          aria-hidden="true"
        >
          <FileQuestion className="h-8 w-8" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-bold text-foreground">
            পৃষ্ঠাটি পাওয়া যায়নি
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            আপনি যে পৃষ্ঠাটি খুঁজছেন তা এখন উপলব্ধ নয় অথবা ঠিকানাটি সঠিক নয়।
          </p>
        </div>
        <Button asChild className="w-full">
          <Link href="/">
            <Home className="h-5 w-5" aria-hidden="true" />
            <span>মূল পাতায় ফিরে যান</span>
          </Link>
        </Button>
      </Card>
    </div>
  );
}
