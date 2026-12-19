// app/disabled/page.tsx
// Shown to accounts deactivated by an instructor or platform administrator.

import type { Metadata } from "next";
import Link from "next/link";
import { Ban, ArrowLeft } from "lucide-react";
import { CreditsFooter } from "@/components/layout/CreditsFooter";

export const metadata: Metadata = {
  title: "Account Disabled",
};

export default function DisabledPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div className="pointer-events-none absolute inset-0 bg-tech-grid opacity-30" aria-hidden="true" />
      <div className="relative w-full max-w-md space-y-6 text-center">
        <div className="rounded-3xl border border-destructive/25 bg-card/95 p-8 shadow-xl shadow-black/5 backdrop-blur-xl space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-destructive/25 bg-destructive/10 text-destructive">
            <Ban className="h-7 w-7" />
          </div>

          <div className="space-y-2">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-destructive">
              Access Paused
            </p>
            <h1 className="text-2xl font-black tracking-tight text-foreground">
              Account disabled
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Your Edvora account is currently inactive. Please contact your tuition teacher or academy administrator to restore access.
            </p>
          </div>

          <Link
            href="/login"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-6 text-xs font-bold text-foreground transition-colors hover:bg-muted"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Portal Gateway</span>
          </Link>
        </div>

        <CreditsFooter variant="minimal" />
      </div>
    </div>
  );
}
