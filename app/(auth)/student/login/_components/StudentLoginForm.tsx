// app/(auth)/student/login/_components/StudentLoginForm.tsx
// Smart student login form with URL deep-link (?workspace=), remembered academy chip,
// and clear portal guidance.

"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { studentLogin } from "@/actions/auth";
import {
  STORAGE_PORTAL_KEY,
  STORAGE_WORKSPACE_KEY,
  saveClientPreference,
  useRememberedWorkspace,
} from "@/lib/auth/client-preferences";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  Info,
  Loader2,
  Lock,
  User,
  X,
} from "lucide-react";

export function StudentLoginForm() {
  const [state, formAction, isPending] = useActionState(studentLogin, null);
  const [showPassword, setShowPassword] = useState(false);

  const rememberedWorkspace = useRememberedWorkspace();
  const [workspaceOverride, setWorkspaceOverride] = useState<string | null>(null);
  const [isEditingOverride, setIsEditingOverride] = useState<boolean | null>(null);
  const [username, setUsername] = useState("");

  const workspace = workspaceOverride !== null ? workspaceOverride : rememberedWorkspace;
  const isEditingWorkspace = isEditingOverride !== null ? isEditingOverride : !workspace;

  const handleSubmit = () => {
    saveClientPreference(STORAGE_PORTAL_KEY, "student");
    saveClientPreference(STORAGE_WORKSPACE_KEY, workspace.toLowerCase());
  };

  const handleClearWorkspace = () => {
    setWorkspaceOverride("");
    setIsEditingOverride(true);
    saveClientPreference(STORAGE_WORKSPACE_KEY, "");
  };

  const looksLikeEmail = username.includes("@");

  return (
    <form action={formAction} onSubmit={handleSubmit} className="space-y-4">
      {state?.error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs font-semibold text-destructive animate-in fade-in-50 duration-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{state.error}</span>
        </div>
      )}

      {/* Portal Indicator */}
      <div className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-3 py-2 text-xs">
        <div className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
          <GraduationCap className="h-4 w-4" />
          <span>Student Portal</span>
        </div>
        <Link
          href="/teacher/login"
          className="text-[11px] font-semibold text-muted-foreground hover:text-foreground hover:underline transition-colors"
        >
          Teacher sign in &rarr;
        </Link>
      </div>

      {/* Smart Academy / Workspace Selector */}
      {!isEditingWorkspace && workspace ? (
        <div className="space-y-1.5">
          <input type="hidden" name="workspace" value={workspace} />
          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Building2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Academy Code
                </p>
                <p className="text-sm font-bold font-mono text-foreground truncate">
                  {workspace}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsEditingOverride(true)}
                className="rounded-lg px-2 py-1 text-[11px] font-semibold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
              >
                Change
              </button>
              <button
                type="button"
                onClick={handleClearWorkspace}
                aria-label="Clear saved academy code"
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="workspace" className="text-xs font-bold text-foreground">
              Academy Code
            </Label>
            <span className="text-[10px] text-muted-foreground font-medium">
              From your teacher (optional for legacy)
            </span>
          </div>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground">
              <Building2 className="h-4 w-4" />
            </div>
            <Input
              id="workspace"
              name="workspace"
              type="text"
              autoComplete="organization"
              disabled={isPending}
              value={workspace}
              onChange={(e) => setWorkspaceOverride(e.target.value.toLowerCase())}
              placeholder="e.g. apex-physics"
              suppressHydrationWarning
              className="h-11 rounded-xl border-border bg-muted/20 pl-10 text-sm font-mono transition-all focus:bg-background focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>
      )}

      {/* Student Username Field */}
      <div className="space-y-1.5">
        <Label htmlFor="username" className="text-xs font-bold text-foreground">
          Student Username
        </Label>
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground">
            <User className="h-4 w-4" />
          </div>
          <Input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            required
            disabled={isPending}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. kasun-2027"
            suppressHydrationWarning
            className="h-11 rounded-xl border-border bg-muted/20 pl-10 text-sm transition-all focus:bg-background focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
        {looksLikeEmail && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-700 dark:text-amber-300">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>
              Students sign in with a <strong>username</strong>, not an email.{" "}
              <Link href="/teacher/login" className="font-bold underline">
                Go to Teacher Login
              </Link>
            </span>
          </div>
        )}
      </div>

      {/* Password Field with Show/Hide Toggle */}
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
            className="h-11 rounded-xl border-border bg-muted/20 pl-10 pr-11 text-sm transition-all focus:bg-background focus:ring-2 focus:ring-emerald-500/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            tabIndex={-1}
            suppressHydrationWarning
            className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Submit CTA */}
      <Button
        type="submit"
        disabled={isPending}
        suppressHydrationWarning
        className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-sm font-bold text-white shadow-md transition-all active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Signing in...</span>
          </>
        ) : (
          <>
            <span>Enter Student Classroom</span>
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>

      {/* Help Note */}
      <div className="pt-2 text-center">
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Forgot your password or need your Academy Code?{" "}
          <span className="font-semibold text-foreground">
            Contact your tuition teacher for a quick reset.
          </span>
        </p>
      </div>
    </form>
  );
}
