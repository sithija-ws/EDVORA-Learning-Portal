// components/profile/ProfileSettingsView.tsx
// Unified, accessible SaaS Profile & Security view shared across Admin, Teacher, and Student portals.

"use client";

import React, { useActionState, useEffect, useState } from "react";
import { changeOwnPasswordAction, updateOwnProfileAction } from "@/actions/profile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";

export interface ProfileSettingsViewProps {
  fullName: string;
  phone: string | null;
  roleLabel: string;
  identifierLabel: string;
  identifierValue: string;
  isActive: boolean;
  memberSince: string;
  topSlot?: React.ReactNode;
}

export function ProfileSettingsView({
  fullName,
  phone,
  roleLabel,
  identifierLabel,
  identifierValue,
  isActive,
  memberSince,
  topSlot,
}: ProfileSettingsViewProps) {
  const [profileState, profileAction, isProfilePending] = useActionState(
    updateOwnProfileAction,
    null
  );
  const [pwdState, pwdAction, isPwdPending] = useActionState(
    changeOwnPasswordAction,
    null
  );

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (profileState?.success) {
      toast.success("Profile updated successfully.");
    }
  }, [profileState]);

  useEffect(() => {
    if (pwdState?.success) {
      toast.success("Password updated successfully.");
    }
  }, [pwdState]);

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <div className="space-y-6">
      {/* ── Identity Header Card ──────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-xs">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid opacity-20" aria-hidden="true" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-lg font-black text-primary">
              {initials || <User className="h-6 w-6" />}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-black tracking-tight text-foreground truncate">
                  {profileState?.data?.fullName ?? fullName}
                </h2>
                <Badge
                  variant="outline"
                  className="border-primary/30 bg-primary/10 text-[10px] font-mono font-bold uppercase tracking-wider text-primary"
                >
                  {roleLabel}
                </Badge>
                {isActive && (
                  <Badge
                    variant="outline"
                    className="border-emerald-500/30 bg-emerald-500/10 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400"
                  >
                    Active
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground font-mono truncate">
                {identifierLabel}: <span className="text-foreground">{identifierValue}</span>
              </p>
            </div>
          </div>

          <div className="text-xs text-muted-foreground sm:text-right shrink-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wider">
              Member Since
            </span>
            <span className="font-mono font-semibold text-foreground tabular-nums">
              {new Date(memberSince).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Optional role-specific slot (e.g., Teacher Academy Code or Student Enrolled Batches) */}
      {topSlot}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ── Personal Information Card ─────────────────────────────────── */}
        <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-border/60 pb-3.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <User className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-black tracking-tight text-foreground">
                Personal Information
              </h3>
              <p className="text-xs text-muted-foreground">
                Update your display name and contact phone number.
              </p>
            </div>
          </div>

          <form action={profileAction} className="space-y-4">
            {profileState?.error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs font-semibold text-destructive"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{profileState.error}</span>
              </div>
            )}

            {profileState?.success && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Profile details saved.</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="profile-identifier" className="text-xs font-bold">
                {identifierLabel}
              </Label>
              <Input
                id="profile-identifier"
                type="text"
                value={identifierValue}
                disabled
                readOnly
                className="h-10 rounded-xl bg-muted/50 font-mono text-xs text-muted-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-fullName" className="text-xs font-bold">
                Full Name
              </Label>
              <Input
                id="profile-fullName"
                name="fullName"
                type="text"
                required
                minLength={2}
                maxLength={100}
                defaultValue={fullName}
                disabled={isProfilePending}
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-phone" className="text-xs font-bold">
                Phone Number <span className="font-normal text-muted-foreground">(Optional)</span>
              </Label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  maxLength={20}
                  defaultValue={phone ?? ""}
                  placeholder="e.g. +94 77 123 4567"
                  disabled={isProfilePending}
                  className="h-10 rounded-xl pl-9"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isProfilePending}
              className="h-10 rounded-xl px-5 text-xs font-bold cursor-pointer"
            >
              {isProfilePending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving...
                </span>
              ) : (
                "Save Profile"
              )}
            </Button>
          </form>
        </section>

        {/* ── Password & Account Security Card ────────────────────────── */}
        <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-border/60 pb-3.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-black tracking-tight text-foreground">
                Account Security
              </h3>
              <p className="text-xs text-muted-foreground">
                Change your sign-in password (minimum 8 characters).
              </p>
            </div>
          </div>

          <form action={pwdAction} className="space-y-4">
            {pwdState?.error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs font-semibold text-destructive"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{pwdState.error}</span>
              </div>
            )}

            {pwdState?.success && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Your password has been updated.</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="currentPassword" className="text-xs font-bold">
                Current Password
              </Label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  id="currentPassword"
                  name="currentPassword"
                  type={showCurrent ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  disabled={isPwdPending}
                  className="h-10 rounded-xl pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((v) => !v)}
                  tabIndex={-1}
                  aria-label={showCurrent ? "Hide current password" : "Show current password"}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="newPassword" className="text-xs font-bold">
                New Password
              </Label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  id="newPassword"
                  name="newPassword"
                  type={showNew ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  disabled={isPwdPending}
                  className="h-10 rounded-xl pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  tabIndex={-1}
                  aria-label={showNew ? "Hide new password" : "Show new password"}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword" className="text-xs font-bold">
                Confirm New Password
              </Label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  disabled={isPwdPending}
                  className="h-10 rounded-xl pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  tabIndex={-1}
                  aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="outline"
              disabled={isPwdPending}
              className="h-10 rounded-xl px-5 text-xs font-bold cursor-pointer"
            >
              {isPwdPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Updating...
                </span>
              ) : (
                "Update Password"
              )}
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}
