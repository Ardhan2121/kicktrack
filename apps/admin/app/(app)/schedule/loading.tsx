import { Skeleton } from "@repo/ui/components/skeleton";

export default function ScheduleLoading() {
  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
        <Skeleton className="h-10 w-64 max-w-full" />
        <Skeleton className="h-10 w-72 max-w-full" />
      </div>
      <Skeleton className="h-96 w-full" />
    </div>
  );
}
