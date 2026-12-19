// components/layout/PageHeader.tsx
// Page header with clear typographic hierarchy, optional back link, and responsive action slot.

import React from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  backHref?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  backHref,
  badge,
  action,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border-b border-border/80 bg-card/85 px-4 py-5 backdrop-blur-sm sm:px-6 sm:py-6",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-tech-grid opacity-20" aria-hidden="true" />
      <div className="relative flex flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {backHref && (
              <Link
                href={backHref}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Go back"
              >
                <ChevronLeft className="h-5 w-5" />
              </Link>
            )}
            <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
              <h1 className="text-xl font-black tracking-tight text-foreground sm:text-2xl truncate">
                {title}
              </h1>
              {badge && <div className="shrink-0">{badge}</div>}
            </div>
          </div>

          {action && <div className="shrink-0">{action}</div>}
        </div>

        {description && (
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
