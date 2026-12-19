// app/(student)/layout.tsx
// Layout for all student-only routes with calm Telemetry Emerald portal theme.

import { StudentNav } from "@/components/layout/StudentNav";
import { CreditsFooter } from "@/components/layout/CreditsFooter";

interface StudentLayoutProps {
  children: React.ReactNode;
}

export default function StudentLayout({ children }: StudentLayoutProps) {
  return (
    <div className="portal-student flex min-h-screen flex-col justify-between bg-background">
      <div>
        <StudentNav />
        <main className="mx-auto max-w-4xl pb-24 sm:pb-12">
          {children}
        </main>
      </div>
      <CreditsFooter variant="full" className="hidden sm:block" />
    </div>
  );
}
