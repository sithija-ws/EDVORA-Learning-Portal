// app/(admin)/admin/dashboard/profile/page.tsx
// Platform Administrator profile & security settings with independent DB admin verification.

import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { createServerAdminClient, createServerClient } from "@/lib/supabase/server";
import { ProfileSettingsView } from "@/components/profile/ProfileSettingsView";

export const instant = false;

export const metadata = {
  title: "Admin Profile – Edvora Platform Console",
};

export default async function AdminProfilePage() {
  const supabase = await createServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/admin/login");
  }

  // Authoritative server-side verification against public.platform_admins
  const adminClient = createServerAdminClient();
  const [{ data: adminRecord }, { data: profile }] = await Promise.all([
    adminClient
      .from("platform_admins")
      .select("user_id, notes, created_at")
      .eq("user_id", user.id)
      .maybeSingle(),
    adminClient
      .from("profiles")
      .select("full_name, phone, is_active, created_at")
      .eq("id", user.id)
      .single(),
  ]);

  if (!adminRecord || !profile || !profile.is_active) {
    redirect("/admin/login");
  }

  const adminStatusBanner = (
    <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-foreground">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
        <ShieldCheck className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="font-bold text-foreground">Platform Super-Administrator Access</p>
        <p className="text-muted-foreground truncate">
          {adminRecord.notes || "Authorized central operations administrator."}
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            Administrator Profile
          </h1>
          <p className="text-xs text-muted-foreground">
            Manage your platform administrator details and sign-in password.
          </p>
        </div>

        <Link
          href="/admin/dashboard"
          className="inline-flex h-9 items-center gap-1.5 self-start rounded-xl border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Operations</span>
        </Link>
      </div>

      <ProfileSettingsView
        fullName={profile.full_name}
        phone={profile.phone}
        roleLabel="Platform Admin"
        identifierLabel="Administrator Email"
        identifierValue={user.email ?? ""}
        isActive={profile.is_active}
        memberSince={adminRecord.created_at || profile.created_at}
        topSlot={adminStatusBanner}
      />
    </div>
  );
}
