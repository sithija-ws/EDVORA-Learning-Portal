// components/auth/AuthShell.tsx
// Shared professional SaaS split-screen authentication shell with distinct
// visual identities for Student Portal and Teacher / Instructor Console.

import React from "react";
import Link from "next/link";
import { BookOpen, Building2, CheckCircle2, GraduationCap, ShieldCheck, Users } from "lucide-react";
import { CreditsFooter } from "@/components/layout/CreditsFooter";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

interface AuthShellProps {
  variant: "student" | "teacher";
  title: string;
  subtitle: string;
  badgeText: string;
  children: React.ReactNode;
}

const VARIANT_CONFIG = {
  student: {
    panelBg: "bg-slate-900 text-slate-50",
    accentGlow: "bg-emerald-500/20",
    secondaryGlow: "bg-sky-500/15",
    badgeClass: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    iconBg: "bg-emerald-500/15 text-emerald-300 border-emerald-400/20",
    headline: "Your tuition classes, organized in one place.",
    description:
      "Watch batch video lessons, read private study PDFs, and stay updated with announcements from your academy.",
    highlights: [
      {
        icon: BookOpen,
        title: "Batch Video Lessons",
        desc: "Stream lessons assigned specifically to your enrolled class batch.",
      },
      {
        icon: CheckCircle2,
        title: "Private Study Notes",
        desc: "Read and download verified PDF handouts anytime on desktop or phone.",
      },
      {
        icon: GraduationCap,
        title: "Instant Class Notices",
        desc: "Never miss schedule updates, exam reminders, or pinned notices.",
      },
    ],
  },
  teacher: {
    panelBg: "bg-zinc-950 text-zinc-50",
    accentGlow: "bg-amber-500/20",
    secondaryGlow: "bg-orange-500/10",
    badgeClass: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    iconBg: "bg-amber-500/15 text-amber-300 border-amber-400/20",
    headline: "Run your tuition academy like a modern SaaS.",
    description:
      "Isolated multi-batch workspaces, controlled student enrollment, protected study materials, and transparent subscriptions.",
    highlights: [
      {
        icon: Building2,
        title: "Isolated Academy Workspace",
        desc: "Dedicated environment with private student rosters and role-based access.",
      },
      {
        icon: Users,
        title: "Batch & Student Control",
        desc: "Enroll students by batch, manage credentials, and toggle access in one click.",
      },
      {
        icon: ShieldCheck,
        title: "Protected Content Delivery",
        desc: "Private PDF note storage with expiring signed links and batch scoping.",
      },
    ],
  },
} as const;

export function AuthShell({ variant, title, subtitle, badgeText, children }: AuthShellProps) {
  const cfg = VARIANT_CONFIG[variant];

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-background">
      {/* ── Left SaaS Brand / Value Panel (Desktop) ─────────────────────── */}
      <aside
        className={`relative hidden lg:flex lg:col-span-5 xl:col-span-5 flex-col justify-between overflow-hidden p-10 xl:p-12 ${cfg.panelBg}`}
      >
        <div
          className={`pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full blur-3xl ${cfg.accentGlow}`}
          aria-hidden="true"
        />
        <div
          className={`pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full blur-3xl ${cfg.secondaryGlow}`}
          aria-hidden="true"
        />

        {/* Brand Link */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/login" className="inline-flex items-center gap-3 group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Edvora"
              className="h-10 w-10 object-contain transition-transform group-hover:scale-105"
            />
            <div>
              <span className="block text-lg font-black tracking-tight leading-none text-white">
                Edvora
              </span>
              <span className="block text-[10px] font-mono uppercase tracking-widest text-white/60 mt-1">
                {badgeText}
              </span>
            </div>
          </Link>
        </div>

        {/* Hero Messaging & Feature Highlights */}
        <div className="relative z-10 space-y-8 my-auto py-8">
          <div className="space-y-3">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold ${cfg.badgeClass}`}
            >
              {badgeText}
            </span>
            <h2 className="text-3xl xl:text-4xl font-black tracking-tight leading-[1.15] text-white">
              {cfg.headline}
            </h2>
            <p className="text-sm leading-relaxed text-white/70 max-w-md">
              {cfg.description}
            </p>
          </div>

          <div className="space-y-4">
            {cfg.highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${cfg.iconBg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-white">{item.title}</p>
                    <p className="text-xs leading-relaxed text-white/65">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-xs text-white/50 flex items-center justify-between border-t border-white/10 pt-5">
          <span>Edvora Multi-Tenant LMS</span>
          <span>Engineered by FrostLabs Studio</span>
        </div>
      </aside>

      {/* ── Right Interactive Auth Column ───────────────────────────────── */}
      <main className="relative lg:col-span-7 xl:col-span-7 flex flex-col justify-between px-4 py-8 sm:px-8 lg:px-12 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid opacity-30" aria-hidden="true" />

        {/* Top Bar (Mobile Brand + Portal Back Link) */}
        <div className="relative z-10 mx-auto w-full max-w-md flex items-center justify-between">
          <Link href="/login" className="inline-flex items-center gap-2 lg:invisible">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Edvora" className="h-8 w-8 object-contain" />
            <span className="text-base font-black tracking-tight text-foreground">Edvora</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              All Portals
            </Link>
            <ThemeToggle />
          </div>
        </div>

        {/* Center Form Container */}
        <div className="relative z-10 mx-auto w-full max-w-md my-auto py-6 space-y-5">
          <div className="space-y-1.5">
            <div className="lg:hidden mb-2">
              <span className="inline-flex items-center rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                {badgeText}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">{subtitle}</p>
          </div>

          <div className="rounded-3xl border border-border/80 bg-card/95 p-6 sm:p-7 shadow-xl shadow-black/5 backdrop-blur-xl">
            {children}
          </div>
        </div>

        <div className="relative z-10 pt-2">
          <CreditsFooter variant="minimal" />
        </div>
      </main>
    </div>
  );
}
