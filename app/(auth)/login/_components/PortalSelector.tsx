// app/(auth)/login/_components/PortalSelector.tsx
// Clean SaaS portal gateway allowing students and teachers to enter their dedicated sign-in screen.

"use client";

import Link from "next/link";
import { ArrowRight, BookOpenCheck, GraduationCap, Sparkles } from "lucide-react";
import { STORAGE_PORTAL_KEY, useClientPreference } from "@/lib/auth/client-preferences";

export function PortalSelector() {
  const lastPortal = useClientPreference(STORAGE_PORTAL_KEY);

  return (
    <div className="space-y-4">
      {/* Student Portal Card */}
      <Link
        href="/student/login"
        className="group relative flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-md"
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          <GraduationCap className="h-6 w-6" />
        </div>

        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-foreground">Student Portal</h2>
            {lastPortal === "student" && (
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                Last used
              </span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Sign in with your class username to watch batch video lessons, read PDF notes, and view class notices.
          </p>
        </div>

        <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-emerald-600 mt-1" />
      </Link>

      {/* Teacher / Academy Portal Card */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md">
        <Link href="/teacher/login" className="group flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary border border-primary/20">
            <BookOpenCheck className="h-6 w-6" />
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-foreground">Teacher &amp; Academy Console</h2>
              {lastPortal === "teacher" && (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                  Last used
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Manage tuition batches, enroll students, publish lessons &amp; notes, and manage your workspace subscription.
            </p>
          </div>

          <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary mt-1" />
        </Link>

        <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
          <span className="text-muted-foreground flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Starting a new tuition academy?</span>
          </span>
          <Link
            href="/teacher/register"
            className="font-bold text-primary hover:underline"
          >
            Apply for 72-Hr Trial &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
