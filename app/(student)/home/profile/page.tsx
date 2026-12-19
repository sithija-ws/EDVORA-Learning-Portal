// app/(student)/home/profile/page.tsx
// Student profile, academy/batch enrollment details, and password security settings.

import React from "react";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProfileSettingsView } from "@/components/profile/ProfileSettingsView";
import { Badge } from "@/components/ui/badge";
import { Building2, GraduationCap } from "lucide-react";

export const instant = false;

export const metadata = {
  title: "My Profile – Edvora Student Portal",
};

export default async function StudentProfilePage() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/student/login");
  }

  const [{ data: profile }, { data: identity }, { data: enrollments }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, phone, role, is_active, created_at")
      .eq("id", user.id)
      .single(),
    supabase
      .from("student_identities")
      .select("username, tenant_id, tenants(name, slug)")
      .eq("student_id", user.id)
      .limit(1)
      .maybeSingle(),
    supabase
      .from("enrollments")
      .select("batches(id, name, year)")
      .eq("student_id", user.id),
  ]);

  if (!profile) {
    redirect("/student/login");
  }
  if (!profile.is_active) {
    redirect("/disabled");
  }

  const tenantInfo = identity?.tenants
    ? Array.isArray(identity.tenants)
      ? identity.tenants[0]
      : identity.tenants
    : null;

  const enrolledBatches = (enrollments ?? [])
    .map((e) => (Array.isArray(e.batches) ? e.batches[0] : e.batches))
    .filter((b): b is { id: string; name: string; year: number } => Boolean(b));

  const displayUsername =
    identity?.username ?? (user.email ? user.email.split("@")[0] : "student");

  const academySummary = (
    <div className="rounded-2xl border border-primary/25 bg-primary/5 p-5 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Building2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Enrolled Academy
            </p>
            <p className="text-sm font-black text-foreground">
              {tenantInfo?.name || "Edvora Classroom"}
            </p>
          </div>
        </div>

        {tenantInfo?.slug && (
          <div className="rounded-xl border border-border bg-card px-3.5 py-2">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Academy Sign-In Code
            </span>
            <span className="font-mono text-sm font-black text-primary">
              {tenantInfo.slug}
            </span>
          </div>
        )}
      </div>

      {enrolledBatches.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border/60">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground mr-1">
            <GraduationCap className="h-3.5 w-3.5 text-primary" />
            Batches:
          </span>
          {enrolledBatches.map((batch) => (
            <Badge
              key={batch.id}
              variant="outline"
              className="border-primary/30 bg-card font-mono text-[10px] font-bold text-primary"
            >
              {batch.name} · {batch.year}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div>
      <PageHeader
        title="My Profile"
        description="View your academy credentials, enrolled batches, and update your password."
        backHref="/home"
      />

      <div className="p-4 sm:p-6">
        <ProfileSettingsView
          fullName={profile.full_name}
          phone={profile.phone}
          roleLabel="Student"
          identifierLabel="Student Username"
          identifierValue={displayUsername}
          isActive={profile.is_active}
          memberSince={profile.created_at}
          topSlot={academySummary}
        />
      </div>
    </div>
  );
}
