// app/(auth)/teacher/register/page.tsx
// Dedicated onboarding application route for tuition teachers wrapped in the executive teacher shell.

import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { TeacherRegisterForm } from "./_components/TeacherRegisterForm";

export const metadata: Metadata = {
  title: "Apply as a Teacher – Edvora",
  description:
    "Submit your tuition academy onboarding application to request a 72-hour trial workspace on Edvora.",
};

export default function TeacherRegisterPage() {
  return (
    <AuthShell
      variant="teacher"
      badgeText="Academy Onboarding"
      title="Apply for a Teacher Workspace"
      subtitle="Submit your academy details for verification and activate your 72-hour trial upon approval."
    >
      <TeacherRegisterForm />
    </AuthShell>
  );
}
