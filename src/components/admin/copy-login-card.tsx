"use client";

import { useState } from "react";
import { Check, Copy, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatLoginShareMessage,
  type LoginShareInfo,
} from "@/lib/admin/login-copy";

interface CopyLoginCardProps {
  info: LoginShareInfo;
}

/**
 * One-click "লগইন তথ্য কপি করুন" card shown immediately after creating a Teacher
 * or Guardian account so the Admin can paste details directly into WhatsApp/SMS.
 */
export function CopyLoginCard({ info }: CopyLoginCardProps) {
  const [copied, setCopied] = useState(false);
  const message = formatLoginShareMessage(info);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Fallback for older mobile browsers without clipboard permission
      const textarea = document.createElement("textarea");
      textarea.value = message;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  }

  return (
    <Card className="border-2 border-status-present-border bg-status-present-bg/40">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2 text-status-present-fg">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <CardTitle className="text-base sm:text-lg text-status-present-fg">
            অ্যাকাউন্ট তৈরি হয়েছে ✓ — লগইন তথ্য শেয়ার করুন
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <pre className="whitespace-pre-wrap rounded-xl border border-border bg-card p-3.5 text-sm leading-relaxed text-foreground font-sans">
          {message}
        </pre>

        <Button
          type="button"
          onClick={handleCopy}
          className="w-full"
          variant={copied ? "secondary" : "default"}
        >
          {copied ? (
            <>
              <Check className="h-5 w-5 text-status-present-fg" aria-hidden="true" />
              <span>লগইন তথ্য কপি হয়েছে ✓</span>
            </>
          ) : (
            <>
              <Copy className="h-5 w-5" aria-hidden="true" />
              <span>লগইন তথ্য কপি করুন</span>
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
