// app/(auth)/student/login/page.tsx
// Dedicated student sign-in portal with smart workspace memory and learner-focused SaaS shell.

import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { StudentLoginForm } from "./_components/StudentLoginForm";

export const metadata: Metadata = {
  title: "Student Sign In – Edvora",
  description: "Sign in to access your tuition batches, video lessons, and study notes on Edvora.",
};

export default function StudentLoginPage() {
  return (
    <AuthShell
      variant="student"
      badgeText="Student Classroom"
      title="Sign in to your classroom"
      subtitle="Enter your academy code and student username provided by your teacher."
    >
      <StudentLoginForm />
    </AuthShell>
  );
}
