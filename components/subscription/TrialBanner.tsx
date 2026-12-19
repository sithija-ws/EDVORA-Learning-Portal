// components/subscription/TrialBanner.tsx
// Displays contextual trial status, remaining progress bar, or expiration alert in staff dashboard.

import React from "react";
import Link from "next/link";
import { Clock, ArrowRight, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TrialBannerProps {
  isTrial: boolean;
  trialEndsAt: string | null;
  trialRemainingSeconds: number;
  isSubscriptionActive: boolean;
  subscriptionStatus: string;
}

const TOTAL_TRIAL_SECONDS = 72 * 3600;

export function TrialBanner({
  isTrial,
  trialRemainingSeconds,
  isSubscriptionActive,
  subscriptionStatus,
}: TrialBannerProps) {
  if (subscriptionStatus === "active" && !isTrial) {
    return null;
  }

  if (subscriptionStatus === "pending_payment") {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-info/30 bg-info/10 px-4 py-3.5 text-xs sm:text-sm text-foreground">
        <div className="flex items-center gap-2.5">
          <Clock className="h-4 w-4 text-info shrink-0" />
          <span>
            <strong>Payment Pending Verification:</strong> Your manual bank transfer receipt is being reviewed by platform administrators.
          </span>
        </div>
        <Link href="/dashboard/subscription" className="shrink-0">
          <Button variant="outline" size="sm" className="h-8 rounded-lg text-xs font-semibold border-info/40 hover:bg-info/15">
            View Details
          </Button>
        </Link>
      </div>
    );
  }

  if (isTrial && isSubscriptionActive) {
    const hours = Math.floor(trialRemainingSeconds / 3600);
    const minutes = Math.floor((trialRemainingSeconds % 3600) / 60);
    const remainingPct = Math.min(
      100,
      Math.max(4, Math.round((trialRemainingSeconds / TOTAL_TRIAL_SECONDS) * 100))
    );

    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-primary/8 px-4 py-3.5 text-xs sm:text-sm text-foreground">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Clock className="h-4 w-4" />
            </span>
            <div>
              <p className="font-bold text-foreground">
                72-Hour Free Trial{" "}
                <span className="font-mono text-primary tabular-nums">
                  ({hours}h {minutes}m left)
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                Explore batches, student enrollment, and study materials before activating a monthly plan.
              </p>
            </div>
          </div>

          <Link href="/dashboard/subscription" className="shrink-0">
            <Button size="sm" className="h-8 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center gap-1.5 shadow-xs">
              <span>Upgrade to Paid Plan</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        {/* Calm linear remaining progress bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-primary/15" aria-hidden="true">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${remainingPct}%` }}
          />
        </div>
      </div>
    );
  }

  if (!isSubscriptionActive) {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-xs sm:text-sm text-destructive">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <div>
            <strong className="block font-bold">Workspace Free Trial Expired</strong>
            <span className="text-xs text-muted-foreground">
              Content editing and student lesson access are restricted. Activate a monthly commercial subscription to resume full service.
            </span>
          </div>
        </div>
        <Link href="/dashboard/subscription" className="shrink-0">
          <Button size="sm" className="h-9 rounded-xl bg-destructive hover:bg-destructive/90 text-destructive-foreground text-xs font-bold shadow-md">
            Activate Subscription
          </Button>
        </Link>
      </div>
    );
  }

  return null;
}
