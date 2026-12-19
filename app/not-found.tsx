// app/not-found.tsx
// Branded 404 page matching the Edvora engineering SaaS design system.

import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Compass } from "lucide-react";
import { CreditsFooter } from "@/components/layout/CreditsFooter";

export const metadata: Metadata = {
  title: "Page Not Found",
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div className="pointer-events-none absolute inset-0 bg-tech-grid opacity-30" aria-hidden="true" />
      <div className="relative w-full max-w-md space-y-6 text-center">
        <div className="rounded-3xl border border-border/80 bg-card/95 p-8 shadow-xl shadow-black/5 backdrop-blur-xl space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
            <Compass className="h-7 w-7" />
          </div>

          <div className="space-y-2">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">
              Error 404
            </p>
            <h1 className="text-2xl font-black tracking-tight text-foreground">
              Page not found
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              The page you&apos;re looking for doesn&apos;t exist, was moved, or you may need to switch portals.
            </p>
          </div>

          <Link
            href="/login"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.99]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Portal Gateway</span>
          </Link>
        </div>

        <CreditsFooter variant="minimal" />
      </div>
    </div>
  );
}
