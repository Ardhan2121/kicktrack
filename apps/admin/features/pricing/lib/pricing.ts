import type { PricingSlot } from "@repo/contracts/pricing";
import type { VenueOperatingHour } from "@repo/contracts/venue";
import {
  weekdayLabels,
  weekdays,
  type Weekday,
} from "@repo/contracts/weekdays";

import { buildHourlySlots, parseTimeToMinutes } from "@/features/schedule/lib/schedule";

export interface PricingCell {
  day: Weekday;
  startTime: string;
  endTime: string;
  enabled: boolean;
  slotId?: string;
  price?: number;
}

export function cellKey(day: Weekday, startTime: string): string {
  return `${day}:${startTime}`;
}

export function parseCellKey(key: string): { day: Weekday; startTime: string } {
  const separatorIndex = key.indexOf(":");
  if (separatorIndex === -1) return { day: 1 as Weekday, startTime: key };
  const day = Number(key.slice(0, separatorIndex)) || 1;
  return { day: day as Weekday, startTime: key.slice(separatorIndex + 1) };
}

export function unionHourColumns(
  operatingHours: VenueOperatingHour[],
): string[] {
  const openDays = operatingHours.filter((hour) => hour.isOpen);
  if (openDays.length === 0) return [];
  const minOpen = openDays.map((hour) => hour.openTime).sort()[0] ?? "08:00";
  const maxClose =
    openDays.map((hour) => hour.closeTime).sort().at(-1) ?? "22:00";
  return buildHourlySlots(minOpen, maxClose);
}

export function buildPricingGrid(
  operatingHours: VenueOperatingHour[],
  slots: PricingSlot[],
): { columns: string[]; cells: Map<string, PricingCell> } {
  const columns = unionHourColumns(operatingHours);
  const cells = new Map<string, PricingCell>();
  const slotByKey = new Map(
    slots.map((slot) => [cellKey(slot.day, slot.startTime), slot]),
  );

  for (const day of weekdays) {
    const hour = operatingHours.find((entry) => entry.day === day);
    for (const startTime of columns) {
      const start = parseTimeToMinutes(startTime);
      const enabled =
        Boolean(hour?.isOpen) &&
        start >= parseTimeToMinutes(hour?.openTime ?? "00:00") &&
        start < parseTimeToMinutes(hour?.closeTime ?? "00:00");
      const slot = slotByKey.get(cellKey(day, startTime));
      cells.set(cellKey(day, startTime), {
        day,
        startTime,
        endTime: `${String(Math.floor(start / 60) + 1).padStart(2, "0")}:00`,
        enabled,
        slotId: slot?.id,
        price: slot?.pricePerSession,
      });
    }
  }

  return { columns, cells };
}

export function formatPriceCompact(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function dayLabel(day: Weekday, variant: "long" | "short") {
  return weekdayLabels[day][variant];
}
