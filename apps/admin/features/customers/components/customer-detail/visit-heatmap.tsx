import type { Customer } from "@repo/contracts/customers";
import type { Weekday } from "@repo/contracts/weekdays";
import { weekdayLabels, weekdays } from "@repo/contracts/weekdays";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Skeleton } from "@repo/ui/components/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@repo/ui/components/tooltip";
import { Fragment, useMemo } from "react";

import { useVenueSettings } from "@/features/venue/hooks/use-venue-settings";
import {
  buildHourlySlots,
  formatHourLabel,
  parseTimeToMinutes,
} from "@/features/schedule/lib/schedule";

import { buildHeatmap } from "../../lib/detail-derive";
import { BlockError, EmptyBlock } from "./detail-fallbacks";

function padHour(hour: number): string {
  return String(hour).padStart(2, "0");
}

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div role="listitem" className="flex flex-col gap-1 bg-card p-4">
      <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
        {label}
      </span>
      <p className="text-xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}

export function HeatmapSection({ customer }: { customer: Customer }) {
  const { settings, isLoading, isError, mutate } = useVenueSettings();
  const { matrix, max } = useMemo(() => buildHeatmap(customer.bookings), [customer.bookings]);

  const slots = useMemo(() => {
    if (!settings) return [];
    const open = settings.operatingHours.filter((h) => h.isOpen);
    if (open.length === 0) return [];
    const minOpen = open.map((h) => h.openTime).sort()[0] ?? "08:00";
    const maxClose = open.map((h) => h.closeTime).sort().at(-1) ?? "23:00";
    return buildHourlySlots(minOpen, maxClose);
  }, [settings]);

  const topSlot = useMemo(() => {
    let best: { key: string; count: number; topUnit: string } | null = null;
    for (const [key, v] of matrix.entries()) {
      if (best === null || v.count > best.count) {
        best = { key, count: v.count, topUnit: v.topUnit };
      }
    }
    return best;
  }, [matrix]);

  const topSlotSummary = useMemo(() => {
    if (!topSlot) return null;
    const dayNum = Number(topSlot.key.split(":")[0]);
    const hour = Number(topSlot.key.split(":")[1]);
    if (!Number.isFinite(dayNum) || !Number.isFinite(hour)) return null;
    const weekday = dayNum as Weekday;
    const dayLong = weekdayLabels[weekday]?.long ?? `Hari ke-${dayNum}`;
    return {
      dayLong,
      hourRange: `${padHour(hour)}.00–${padHour(hour + 1)}.00`,
      countLabel: `${topSlot.count}× main`,
      topUnit: topSlot.topUnit || "—",
    };
  }, [topSlot]);

  const hasBookings = customer.bookings.length > 0;

  return (
    <Card aria-label="Pola main">
      <CardHeader className="border-b">
        <CardTitle>Pola main</CardTitle>
      </CardHeader>
      <CardContent>
        {topSlotSummary && hasBookings ? (
          <div
            role="list"
            aria-label="Ringkasan slot tersering"
            className="mb-4 grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border md:grid-cols-4"
          >
            <StatCell label="Hari tersering" value={topSlotSummary.dayLong} />
            <StatCell label="Jam tersering" value={topSlotSummary.hourRange} />
            <StatCell label="Frekuensi" value={topSlotSummary.countLabel} />
            <StatCell label="Unit tersering" value={topSlotSummary.topUnit} />
          </div>
        ) : null}
        {isLoading ? (
          <div
            className="flex flex-col gap-4"
            aria-label="Memuat pola main"
          >
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-2 bg-card p-4">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-5 w-20" />
                </div>
              ))}
            </div>
            <Skeleton className="h-40 w-full" />
          </div>
        ) : isError || !settings ? (
          <BlockError message="Jam operasional gagal dimuat." onRetry={() => void mutate()} />
        ) : customer.bookings.length === 0 ? (
          <EmptyBlock />
        ) : (
          <TooltipProvider>
            <div className="overflow-x-auto">
              <div className="min-w-[640px]" role="grid" aria-label="Heatmap pola main per hari dan jam">
                <div className="grid" style={{ gridTemplateColumns: `52px repeat(${slots.length}, minmax(36px, 1fr))` }}>
                  <span />
                  {slots.map((s) => (
                    <span key={s} className="pb-1 text-center text-[11px] text-muted-foreground">
                      {formatHourLabel(s)}
                    </span>
                  ))}
                  {weekdays.map((day) => {
                    const oh = settings.operatingHours.find((h) => h.day === day);
                    return (
                      <Fragment key={`row-${day}`}>
                        <span className="py-1 pr-2 text-xs font-medium text-muted-foreground">
                          {weekdayLabels[day].short}
                        </span>
                        {slots.map((slot) => {
                          if (!oh?.isOpen) {
                            return <span key={`${day}-${slot}`} className="m-px flex h-8 items-center justify-center rounded-sm bg-muted/40 text-[10px] text-muted-foreground" title="Tutup">–</span>;
                          }
                          const slotMin = parseTimeToMinutes(slot);
                          const openMin = parseTimeToMinutes(oh.openTime);
                          const closeMin = parseTimeToMinutes(oh.closeTime);
                          if (slotMin < openMin || slotMin >= closeMin) {
                            return <span key={`${day}-${slot}`} className="m-px h-8 rounded-sm bg-muted/30" />;
                          }
                          const hour = Number(slot.split(":")[0]);
                          const cell = matrix.get(`${day}:${hour}`);
                          const count = cell?.count ?? 0;
                          const intensity = max === 0 || count === 0 ? 0 : count / max;
                          const bg = count === 0
                            ? "bg-muted/40"
                            : intensity > 0.66 ? "bg-primary text-primary-foreground"
                            : intensity > 0.33 ? "bg-primary/60 text-primary-foreground"
                            : "bg-primary/25";
                          return (
                            <Tooltip key={`${day}-${slot}`}>
                              <TooltipTrigger asChild>
                                <button
                                  type="button"
                                  className={`m-px flex h-8 items-center justify-center rounded-sm border text-[11px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${bg} ${count === 0 ? "border-transparent" : "border-primary/40"}`}
                                   aria-label={`${weekdayLabels[day].short} jam ${slot}: ${count} kali main${cell ? `, unit paling sering ${cell.topUnit}` : ""}`}
                                >
                                  {count > 0 ? count : ""}
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>
                                {count}× main, unit paling sering {cell?.topUnit ?? "—"}
                              </TooltipContent>
                            </Tooltip>
                          );
                        })}
                      </Fragment>
                    );
                  })}
                </div>
              </div>
            </div>
          </TooltipProvider>
        )}
      </CardContent>
    </Card>
  );
}
