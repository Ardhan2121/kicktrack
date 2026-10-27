import { Skeleton } from "@repo/ui/components/skeleton";

export function ValueHeroSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-4xl ring-1 ring-foreground/5"
      aria-label="Memuat ringkasan pelanggan"
    >
      <div className="grid grid-cols-2 gap-px bg-border md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3 bg-card p-6">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>
      <div className="border-t bg-card px-6 py-3">
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="flex flex-col gap-3 border-t bg-card p-6">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-56 w-full" />
      </div>
    </div>
  );
}

export function DetailPageSkeleton() {
  return (
    <div
      className="mx-auto flex w-full max-w-screen-2xl flex-col gap-5"
      aria-busy="true"
      aria-label="Memuat detail pelanggan"
    >
      <Skeleton className="h-8 w-44 rounded-md" />
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-1 pb-3">
        <div className="flex items-center gap-3">
          <Skeleton className="size-12 rounded-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-8 w-24 rounded-md" />
          <Skeleton className="h-8 w-28 rounded-md" />
          <Skeleton className="h-8 w-16 rounded-md" />
          <Skeleton className="h-8 w-28 rounded-md" />
        </div>
      </div>
      <ValueHeroSkeleton />
      <div className="flex gap-2">
        <Skeleton className="h-8 w-28 rounded-md" />
        <Skeleton className="h-8 w-24 rounded-md" />
        <Skeleton className="h-8 w-32 rounded-md" />
        <Skeleton className="h-8 w-32 rounded-md" />
      </div>
      <Skeleton className="h-72 w-full rounded-4xl" />
    </div>
  );
}
