// actions/profile.ts
// Authenticated self-service profile & password actions shared across Admin, Teacher, and Student portals.
// Strictly scopes writes to the verified auth.uid() and never allows modifying role or active status.

"use server";

import { revalidatePath } from "next/cache";
import { createServerClient } from "@/lib/supabase/server";
import { changePasswordSchema, updateProfileSchema } from "@/lib/validators/profile";
import type { ActionResult } from "@/types";

/**
 * Updates the authenticated user's own display name and optional contact phone number.
 */
export async function updateOwnProfileAction(
  _prevState: ActionResult<{ fullName: string; phone: string | null }> | null,
  formData: FormData
): Promise<ActionResult<{ fullName: string; phone: string | null }>> {
  const supabase = await createServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      data: null,
      error: "Authentication required. Please sign in again.",
    };
  }

  const rawFullName = formData.get("fullName");
  const rawPhone = formData.get("phone");

  const parsed = updateProfileSchema.safeParse({
    fullName: typeof rawFullName === "string" ? rawFullName : "",
    phone: typeof rawPhone === "string" ? rawPhone : "",
  });

  if (!parsed.success) {
    return {
      success: false,
      data: null,
      error: parsed.error.issues[0]?.message ?? "Invalid profile details",
    };
  }

  const cleanName = parsed.data.fullName;
  const cleanPhone = parsed.data.phone && parsed.data.phone.length > 0 ? parsed.data.phone : null;

  const { error: updateErr } = await supabase
    .from("profiles")
    .update({
      full_name: cleanName,
      phone: cleanPhone,
    })
    .eq("id", user.id);

  if (updateErr) {
    return {
      success: false,
      data: null,
      error: updateErr.message || "Failed to update profile details",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/profile");
  revalidatePath("/home");
  revalidatePath("/home/profile");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/dashboard/profile");

  return {
    success: true,
    data: { fullName: cleanName, phone: cleanPhone },
    error: null,
  };
}

/**
 * Verifies the user's current password before updating their Supabase Auth password.
 */
export async function changeOwnPasswordAction(
  _prevState: ActionResult<{ updated: boolean }> | null,
  formData: FormData
): Promise<ActionResult<{ updated: boolean }>> {
  const supabase = await createServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user || !user.email) {
    return {
      success: false,
      data: null,
      error: "Authentication required. Please sign in again.",
    };
  }

  const rawCurrent = formData.get("currentPassword");
  const rawNew = formData.get("newPassword");
  const rawConfirm = formData.get("confirmPassword");

  const parsed = changePasswordSchema.safeParse({
    currentPassword: typeof rawCurrent === "string" ? rawCurrent : "",
    newPassword: typeof rawNew === "string" ? rawNew : "",
    confirmPassword: typeof rawConfirm === "string" ? rawConfirm : "",
  });

  if (!parsed.success) {
    return {
      success: false,
      data: null,
      error: parsed.error.issues[0]?.message ?? "Invalid password input",
    };
  }

  // Re-authenticate with current password to prevent hijacked-session silent takeover
  const { error: verifyErr } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.currentPassword,
  });

  if (verifyErr) {
    return {
      success: false,
      data: null,
      error: "Current password is incorrect.",
    };
  }

  const { error: pwdErr } = await supabase.auth.updateUser({
    password: parsed.data.newPassword,
  });

  if (pwdErr) {
    return {
      success: false,
      data: null,
      error: pwdErr.message || "Could not update password. Please try again.",
    };
  }

  return {
    success: true,
    data: { updated: true },
    error: null,
  };
}
