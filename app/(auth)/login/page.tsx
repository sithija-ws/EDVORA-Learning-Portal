// app/(auth)/login/page.tsx
// Clean SaaS portal selector gateway directing Students and Teachers to their tailored sign-in screens.

import type { Metadata } from "next";
import { PortalSelector } from "./_components/PortalSelector";
import { CreditsFooter } from "@/components/layout/CreditsFooter";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export const metadata: Metadata = {
  title: "Sign In – Edvora Learning Platform",
  description: "Choose your Edvora portal — Student Classroom or Teacher Academy Console.",
};

export default function LoginPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12">
      {/* Subtle engineering background grid & ambient accents */}
      <div className="pointer-events-none absolute inset-0 bg-tech-grid opacity-35" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      <div className="relative w-full max-w-lg space-y-6">
        {/* Brand Header */}
        <div className="space-y-3 text-center">
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center transition-transform hover:scale-105">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Edvora"
              className="h-16 w-16 object-contain drop-shadow-md"
            />
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
              Welcome to Edvora
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Select your portal below to continue to your classroom or academy workspace.
            </p>
          </div>
        </div>

        {/* Portal Selection Cards */}
        <PortalSelector />

        <div className="pt-2">
          <CreditsFooter variant="minimal" />
        </div>
      </div>
    </div>
  );
}
