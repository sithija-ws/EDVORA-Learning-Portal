import { Skeleton } from "@/components/ui/skeleton";

export default function TeacherDashboardLoading() {
  return (
    <div className="animate-in fade-in-50 duration-150">
      {/* Page Header Skeleton */}
      <div className="border-b border-border/80 bg-card px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <Skeleton className="h-7 w-40 rounded-lg" />
            <Skeleton className="h-4 w-72 rounded-md" />
          </div>
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-8">
        {/* Trial Banner Skeleton */}
        <Skeleton className="h-14 w-full rounded-2xl" />

        {/* Metric Stats Cards Skeleton (matches 3-col layout) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between sm:flex-col sm:items-start gap-3 rounded-2xl border border-border bg-card p-4 sm:p-5"
            >
              <div className="flex items-center gap-2.5">
                <Skeleton className="h-8 w-8 rounded-xl" />
                <Skeleton className="h-3.5 w-24 rounded-md" />
              </div>
              <Skeleton className="h-8 w-14 rounded-md" />
            </div>
          ))}
        </div>

        {/* Quick Actions Skeleton */}
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-9 w-28 rounded-lg" />
          <Skeleton className="h-9 w-36 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>

        {/* Batch Cards Grid Skeleton */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-28 rounded-md" />
            <Skeleton className="h-4 w-16 rounded-md" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card overflow-hidden">
                <Skeleton className="h-1 w-full rounded-none" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-5 w-36 rounded-md" />
                  <Skeleton className="h-3.5 w-20 rounded-md" />
                  <Skeleton className="h-4 w-full rounded-md" />
                </div>
                <div className="border-t border-border/60 bg-muted/20 px-5 py-3 flex items-center justify-between">
                  <Skeleton className="h-4 w-24 rounded-md" />
                  <Skeleton className="h-4 w-16 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
