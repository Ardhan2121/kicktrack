import { Fragment } from "react";

import { cn } from "@/lib/utils";

interface SlotGridSkeletonProps {
  slots: string[];
  /** Urutan [fieldTypeId, jumlah unit] sesuai grouping grid asli */
  typeGroups: { typeId: string; unitCount: number }[];
  className?: string;
}

export function SlotGridSkeleton({
  slots,
  typeGroups,
  className,
}: SlotGridSkeletonProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)} aria-hidden="true">
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="bg-muted animate-pulse h-5 w-16 rounded-full"
          />
        ))}
      </div>

      <div className="flex overflow-hidden rounded-xl border">
        <div className="bg-background w-32 shrink-0 border-r">
          <div className="bg-muted flex h-9 items-center border-b px-3">
            <div className="bg-muted animate-pulse h-3 w-14 rounded-sm" />
          </div>
          {typeGroups.map(({ typeId, unitCount }) => (
            <Fragment key={typeId}>
              <div className="bg-muted/40 flex h-9 items-center border-b px-3">
                <div className="bg-muted animate-pulse h-3 w-20 rounded-sm" />
              </div>
              {Array.from({ length: unitCount }).map((_, index) => (
                <div key={index} className="flex h-14 items-center border-b px-3">
                  <div className="bg-muted animate-pulse h-3 w-16 rounded-sm" />
                </div>
              ))}
            </Fragment>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div
            className="grid"
            style={{
              gridTemplateColumns: `repeat(${slots.length || 8}, minmax(4.75rem, 1fr))`,
              minWidth: `${(slots.length || 8) * 4.75}rem`,
            }}
          >
            {slots.map((slot, index) => (
              <div
                key={slot + index}
                className="bg-muted flex h-9 items-center justify-center border-b border-l px-1 first:border-l-0"
              >
                <div className="bg-background/80 animate-pulse h-3 w-10 rounded-sm" />
              </div>
            ))}
            {typeGroups.map(({ typeId, unitCount }) => (
              <Fragment key={typeId}>
                <div
                  className="bg-muted/40 h-9 border-b"
                  style={{ gridColumn: "1 / -1" }}
                />
                {Array.from({ length: unitCount }).map((_, rowIndex) => (
                  <div key={rowIndex} className="contents">
                    {slots.map((slot, cellIndex) => (
                      <div
                        key={`${rowIndex}-${cellIndex}`}
                        className="bg-muted/60 animate-pulse m-0.5 h-13 rounded-lg"
                      />

                    ))}
                  </div>
                ))}
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
