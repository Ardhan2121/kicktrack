"use client";

import Link from "next/link";

import { Card, CardContent } from "@repo/ui/components/card";

import type { DashboardTimeline } from "@repo/contracts/dashboard";

import { NowMarker } from "@/components/now-marker";
import {
  useVenueNow,
  useVenueTimezone,
} from "@/features/venue/hooks/use-venue-datetime";
import { BOOKING_STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

const LABEL_WIDTH = "w-16";
const GRID_MIN_WIDTH = "min-w-[860px]";

type TimelineEntry = DashboardTimeline["entries"][number];

function parseTime(value: string): number {
  const [hour, minute] = value.split(":");
  return Number(hour) * 60 + Number(minute);
}

function timeLabel(value: string): string {
  return value.replace(":", ".");
}

function blockClass(status: TimelineEntry["status"]): string {
  if (status === "checked-in") return "bg-(--chart-1)/90 text-white";
  if (status === "booked") return "bg-(--chart-2)/90 text-white";
  if (status === "no-show") return "bg-destructive/10 text-destructive";
  if (status === "cancelled")
    return "bg-muted text-muted-foreground line-through";
  return "bg-muted text-muted-foreground";
}

interface TimelineRowProps {
  openTime: string;
  hours: string[];
  totalMinute: number;
  nowMinute: number | null;
  unitName: string;
  typeName: string;
  entries: TimelineEntry[];
}

function TimelineRow({
  openTime,
  hours,
  totalMinute,
  nowMinute,
  unitName,
  typeName,
  entries,
}: TimelineRowProps) {
  const openMinute = parseTime(openTime);
  const closeMinute = openMinute + totalMinute;
  const showNow =
    nowMinute !== null && nowMinute >= openMinute && nowMinute <= closeMinute;

  return (
    <div className="flex items-stretch">
      <div className="bg-card sticky left-0 z-10 flex w-16 shrink-0 flex-col justify-center px-3">
        <p className="truncate text-xs font-medium">{unitName}</p>
        <p className="text-muted-foreground truncate text-[10px]">
          {typeName}
        </p>
      </div>
      <div className="relative h-11 flex-1 border-t border-border/60">
        <div className="absolute inset-0 flex">
          {hours.map((hour) => (
            <div key={hour} className="flex-1 border-l border-border/40" />
          ))}
        </div>
        {showNow ? (
          <span
            className="bg-primary absolute z-10 w-px"
            style={{
              top: 0,
              bottom: 0,
              left: `${(((nowMinute ?? 0) - openMinute) / totalMinute) * 100}%`,
            }}
            aria-hidden
          />
        ) : null}
        {entries.map((entry) => (
          <Link
            key={entry.id}
            href={`/bookings/${entry.id}`}
            aria-label={`${BOOKING_STATUS_LABELS[entry.status]} · ${entry.customer}`}
            title={`${timeLabel(entry.start)}–${timeLabel(entry.end)} · ${entry.customer}`}
            className={cn(
              "absolute inset-y-1.5 flex flex-col justify-center overflow-hidden rounded-lg px-2",
              blockClass(entry.status),
            )}
            style={{
              left: `${((parseTime(entry.start) - openMinute) / totalMinute) * 100}%`,
              width: `${((parseTime(entry.end) - parseTime(entry.start)) / totalMinute) * 100}%`,
            }}
          >
            <span className="truncate text-xs font-medium leading-tight">
              {entry.customer}
            </span>
            <span className="opacity-70 truncate text-[10px] leading-tight tabular-nums">
              {timeLabel(entry.start)}–{timeLabel(entry.end)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function DashboardTimeline({
  timeline,
}: {
  timeline: DashboardTimeline;
}) {
  const { time } = useVenueNow() ?? {};
  const timezone = useVenueTimezone();
  const nowMinute = time ? parseTime(time) : null;

  if (timeline.units.length === 0) {
    return (
      <Card aria-label="Jadwal unit hari ini">
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Belum ada lapangan aktif. Tambahkan unit di menu Pengaturan
            Lapangan.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!timeline.openTime || !timeline.closeTime) {
    return (
      <Card aria-label="Jadwal unit hari ini">
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Venue tutup hari ini.
          </p>
        </CardContent>
      </Card>
    );
  }

  const openTime = timeline.openTime;
  const closeTime = timeline.closeTime;
  const openMinute = parseTime(openTime);
  const totalMinute = parseTime(closeTime) - openMinute;
  const hours = Array.from({ length: totalMinute / 60 }, (_, index) =>
    `${String(Number(openTime.slice(0, 2)) + index).padStart(2, "0")}.00`,
  );
  const showNowMarker =
    nowMinute !== null &&
    nowMinute >= openMinute &&
    nowMinute <= parseTime(closeTime);
  const nowPercent = showNowMarker
    ? ((nowMinute - openMinute) / totalMinute) * 100
    : 0;

  return (
    <Card aria-label="Jadwal unit hari ini">
      <CardContent className="flex flex-col gap-4">
        <div className="overflow-x-auto">
          <div className={GRID_MIN_WIDTH}>
            <div className="flex">
              <div className={LABEL_WIDTH} />
              <div className="flex-1">
                <div className="relative flex h-5 items-center">
                  {hours.map((hour) => (
                    <span
                      key={hour}
                      className="flex-1 text-center text-[10px] text-muted-foreground tabular-nums"
                    >
                      {hour}
                    </span>
                  ))}
                  {showNowMarker && time ? (
                    <span
                      className="absolute top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${nowPercent}%` }}
                    >
                      <NowMarker time={time} timeZone={timezone} />
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
            {timeline.units.map((unit) => (
              <TimelineRow
                key={unit.id}
                openTime={openTime}
                hours={hours}
                totalMinute={totalMinute}
                nowMinute={nowMinute}
                unitName={unit.name}
                typeName={unit.typeName}
                entries={timeline.entries.filter(
                  (entry) => entry.unitId === unit.id,
                )}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
