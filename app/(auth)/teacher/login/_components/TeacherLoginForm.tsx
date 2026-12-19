// app/(auth)/teacher/login/_components/TeacherLoginForm.tsx
// Smart dedicated teacher login form with remembered email, onboarding status styling,
// and inline email-verification resend action.

"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { resendVerificationEmail, teacherLogin } from "@/actions/auth";
import {
  STORAGE_PORTAL_KEY,
  STORAGE_TEACHER_EMAIL_KEY,
  saveClientPreference,
  useClientPreference,
} from "@/lib/auth/client-preferences";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";

export function TeacherLoginForm() {
  const [state, formAction, isPending] = useActionState(teacherLogin, null);
  const [showPassword, setShowPassword] = useState(false);

  const rememberedEmail = useClientPreference(STORAGE_TEACHER_EMAIL_KEY);
  const [emailOverride, setEmailOverride] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);

  const email = emailOverride !== null ? emailOverride : rememberedEmail;

  const handleSubmit = () => {
    setResendMessage(null);
    saveClientPreference(STORAGE_PORTAL_KEY, "teacher");
    saveClientPreference(STORAGE_TEACHER_EMAIL_KEY, email.toLowerCase());
  };

  const handleResend = async () => {
    if (!email.trim()) return;
    setIsResending(true);
    setResendMessage(null);
    try {
      const res = await resendVerificationEmail(email.trim());
      if (res.success) {
        setResendMessage("Verification email resent! Please check your inbox.");
      } else {
        setResendMessage(res.error || "Could not resend verification email.");
      }
    } finally {
      setIsResending(false);
    }
  };

  const errorText = state?.error || "";
  const isPendingReview = errorText.toLowerCase().includes("under review");
  const isUnconfirmedEmail = errorText.toLowerCase().includes("verify your email");

  return (
    <form action={formAction} onSubmit={handleSubmit} className="space-y-4">
      {errorText && (
        <div
          role="alert"
          className={`flex flex-col gap-2 rounded-xl border p-3 text-xs font-semibold animate-in fade-in-50 duration-200 ${
            isPendingReview || isUnconfirmedEmail
              ? "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300"
              : "border-destructive/20 bg-destructive/10 text-destructive"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {isPendingReview ? (
              <Clock className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <span>{errorText}</span>
          </div>

          {isUnconfirmedEmail && email.includes("@") && (
            <div className="pl-6">
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold underline hover:no-underline cursor-pointer disabled:opacity-60"
              >
                {isResending ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Sending verification link...</span>
                  </>
                ) : (
                  <span>Resend verification email</span>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {resendMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{resendMessage}</span>
        </div>
      )}

      {/* Portal Indicator */}
      <div className="flex items-center justify-between rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs">
        <div className="flex items-center gap-2 font-semibold text-primary">
          <BookOpenCheck className="h-4 w-4" />
          <span>Instructor Console</span>
        </div>
        <Link
          href="/student/login"
          className="text-[11px] font-semibold text-muted-foreground hover:text-foreground hover:underline transition-colors"
        >
          Student sign in &rarr;
        </Link>
      </div>

      {/* Teacher Email Address */}
      <div className="space-y-1.5">
        <Label htmlFor="username" className="text-xs font-bold text-foreground">
          Educator Email
        </Label>
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground">
            <Mail className="h-4 w-4" />
          </div>
          <Input
            id="username"
            name="username"
            type="email"
            autoComplete="email"
            required
            disabled={isPending}
            value={email}
            onChange={(e) => setEmailOverride(e.target.value)}
            placeholder="teacher@example.com"
            suppressHydrationWarning
            className="h-11 rounded-xl border-border bg-muted/20 pl-10 text-sm transition-all focus:bg-background focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Password with Show/Hide Toggle */}
      <div className="space-y-1.5">
        <Label htmlFor="password" className="text-xs font-bold text-foreground">
          Password
        </Label>
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground">
            <Lock className="h-4 w-4" />
          </div>
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            disabled={isPending}
            placeholder="••••••••••••"
            suppressHydrationWarning
            className="h-11 rounded-xl border-border bg-muted/20 pl-10 pr-11 text-sm transition-all focus:bg-background focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            tabIndex={-1}
            suppressHydrationWarning
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        disabled={isPending}
        suppressHydrationWarning
        className="w-full h-11 rounded-xl font-bold text-sm shadow-md transition-all active:scale-[0.98] mt-2 cursor-pointer"
      >
        {isPending ? (
          <span className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Signing in...</span>
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <span>Access Instructor Console</span>
            <ArrowRight className="h-4 w-4" />
          </span>
        )}
      </Button>

      <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
        <span>New tuition educator?</span>
        <Link
          href="/teacher/register"
          className="font-bold text-primary hover:underline"
        >
          Apply for 72-Hr Trial &rarr;
        </Link>
      </div>
    </form>
  );
}
