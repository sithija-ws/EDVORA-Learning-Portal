import { Skeleton } from "@/components/ui/skeleton";

export default function StudentHomeLoading() {
  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-4xl mx-auto animate-in fade-in-50 duration-150">
      {/* ── 1. Telemetry & Welcome Banner Skeleton ───────────────────── */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <Skeleton className="h-4 w-28 rounded-full" />
          <Skeleton className="h-5 w-36 rounded-md" />
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48 sm:w-64 rounded-lg" />
            <Skeleton className="h-3.5 w-44 rounded-md" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-12 w-20 rounded-xl" />
            <Skeleton className="h-12 w-20 rounded-xl" />
            <Skeleton className="h-12 w-20 rounded-xl" />
          </div>
        </div>
      </div>

      {/* ── 2. Hero Lesson Spotlight Skeleton ───────────────────────── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-36 rounded-md" />
          <Skeleton className="h-4 w-20 rounded-md" />
        </div>
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <Skeleton className="h-1 w-full rounded-none" />
          <div className="grid sm:grid-cols-5">
            <Skeleton className="sm:col-span-2 aspect-video w-full rounded-none" />
            <div className="sm:col-span-3 p-5 space-y-3">
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="h-6 w-3/4 rounded-md" />
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-9 w-36 rounded-xl mt-2" />
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. Secondary Lessons Shelf Skeleton (2 cols) ───────────── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-48 rounded-md" />
          <Skeleton className="h-4 w-20 rounded-md" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
              <Skeleton className="h-14 w-24 shrink-0 rounded-lg" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-3/4 rounded-md" />
                <Skeleton className="h-3 w-1/2 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 4. Study Notes Shelf Skeleton (3 cols) ─────────────────── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-44 rounded-md" />
          <Skeleton className="h-4 w-24 rounded-md" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-8 w-8 rounded-lg" />
                <Skeleton className="h-4 w-10 rounded" />
              </div>
              <Skeleton className="h-4 w-4/5 rounded-md" />
              <Skeleton className="h-3 w-24 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
