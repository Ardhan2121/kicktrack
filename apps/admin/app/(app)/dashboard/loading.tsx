import { Skeleton } from "@repo/ui/components/skeleton";

export default function Loading() {
  return (
    <div
      className="mx-auto flex w-full max-w-screen-2xl flex-col gap-8"
      aria-busy="true"
      aria-label="Memuat dashboard"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-8 w-40" />
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-5 w-20" />
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-4xl bg-border xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex flex-col gap-3 bg-card p-6">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-7 w-24" />
              <Skeleton className="h-3 w-28" />
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
      <div className="grid gap-4 xl:grid-cols-12">
        <Skeleton className="h-56 w-full rounded-2xl xl:col-span-7" />
        <Skeleton className="h-56 w-full rounded-2xl xl:col-span-5" />
      </div>
    </div>
  );
}
