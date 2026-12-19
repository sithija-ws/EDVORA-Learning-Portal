// app/(auth)/teacher/login/page.tsx
// Dedicated instructor sign-in screen wrapped in the executive teacher SaaS shell.

import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { TeacherLoginForm } from "./_components/TeacherLoginForm";

export const metadata: Metadata = {
  title: "Teacher Sign In – Edvora Instructor Console",
  description: "Sign in to manage your tuition batches, video lessons, study notes, notices, and billing.",
};

export default function TeacherLoginPage() {
  return (
    <AuthShell
      variant="teacher"
      badgeText="Instructor Console"
      title="Educator Sign In"
      subtitle="Sign in with your academy email to manage batches, students, and materials."
    >
      <TeacherLoginForm />
    </AuthShell>
  );
}
