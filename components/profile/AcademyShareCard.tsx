// components/profile/AcademyShareCard.tsx
// Displays the teacher's Academy Code (tenant.slug) and direct student login link
// with one-click copy controls so teachers can easily onboard their students.

"use client";

import React, { useState } from "react";
import { Building2, Check, Copy, Link2 } from "lucide-react";
import { toast } from "sonner";

interface AcademyShareCardProps {
  academyName: string;
  academyCode: string;
  compact?: boolean;
}

export function AcademyShareCard({
  academyName,
  academyCode,
  compact = false,
}: AcademyShareCardProps) {
  const [copiedField, setCopiedField] = useState<"code" | "link" | null>(null);

  const handleCopy = async (kind: "code" | "link") => {
    const value =
      kind === "code"
        ? academyCode
        : `${window.location.origin}/student/login?workspace=${encodeURIComponent(academyCode)}`;

    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(kind);
      toast.success(
        kind === "code"
          ? `Academy code "${academyCode}" copied`
          : "Student login invite link copied"
      );
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error("Unable to copy automatically. Please copy manually.");
    }
  };

  if (compact) {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3.5 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Building2 className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-foreground truncate">{academyName}</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                · Student Academy Code:
              </span>
            </div>
            <p className="font-mono text-sm font-black tracking-tight text-primary truncate">
              {academyCode}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleCopy("code")}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
          >
            {copiedField === "code" ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-muted-foreground" />
            )}
            <span>{copiedField === "code" ? "Copied" : "Copy Code"}</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy("link")}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-95"
          >
            {copiedField === "link" ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Link2 className="h-3.5 w-3.5" />
            )}
            <span>{copiedField === "link" ? "Link Copied" : "Copy Student Link"}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-black tracking-tight text-foreground">
              {academyName}
            </h2>
            <p className="text-xs text-muted-foreground">
              Share your Academy Code or invite link so students can sign in at{" "}
              <span className="font-mono text-foreground">/student/login</span>.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3">
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Academy Code
            </span>
            <span className="font-mono text-base font-black text-primary truncate block">
              {academyCode}
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleCopy("code")}
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
          >
            {copiedField === "code" ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-muted-foreground" />
            )}
            <span>{copiedField === "code" ? "Copied" : "Copy"}</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3">
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Direct Student Login URL
            </span>
            <span className="font-mono text-xs text-foreground truncate block">
              /student/login?workspace={academyCode}
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleCopy("link")}
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            {copiedField === "link" ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Link2 className="h-3.5 w-3.5" />
            )}
            <span>{copiedField === "link" ? "Copied" : "Copy Link"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
