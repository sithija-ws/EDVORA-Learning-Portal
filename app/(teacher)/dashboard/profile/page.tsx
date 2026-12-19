// app/(teacher)/dashboard/profile/page.tsx
// Teacher profile, Academy Code sharing widget, and account security settings.

import React from "react";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { requireTenantContext } from "@/lib/auth/tenant";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProfileSettingsView } from "@/components/profile/ProfileSettingsView";
import { AcademyShareCard } from "@/components/profile/AcademyShareCard";

export const instant = false;

export const metadata = {
  title: "Profile & Academy – Edvora",
};

export default async function TeacherProfilePage() {
  const tenant = await requireTenantContext();
  const supabase = await createServerClient();

  const [
    {
      data: { user },
    },
    { data: profile },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("profiles")
      .select("full_name, phone, is_active, created_at")
      .eq("id", tenant.userId)
      .single(),
  ]);

  if (!user || !profile) {
    redirect("/teacher/login");
  }

  const roleLabel =
    tenant.role === "owner"
      ? "Academy Owner"
      : tenant.role === "admin"
      ? "Academy Admin"
      : tenant.role === "instructor"
      ? "Instructor"
      : "Assistant";

  return (
    <div>
      <PageHeader
        title="Profile & Academy"
        description="Manage your educator profile, password, and student Academy Code."
        backHref="/dashboard"
      />

      <div className="p-4 sm:p-6">
        <ProfileSettingsView
          fullName={profile.full_name}
          phone={profile.phone}
          roleLabel={roleLabel}
          identifierLabel="Educator Email"
          identifierValue={user.email ?? ""}
          isActive={profile.is_active}
          memberSince={profile.created_at}
          topSlot={
            <AcademyShareCard
              academyName={tenant.tenantName}
              academyCode={tenant.tenantSlug}
            />
          }
        />
      </div>
    </div>
  );
}
