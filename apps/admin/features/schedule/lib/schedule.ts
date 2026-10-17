import type { FieldUnit } from "@repo/contracts/fields";
import type { ScheduleEntry } from "@repo/contracts/schedule";
import type { Weekday } from "@repo/contracts/weekdays";

import type { DateTimeParts } from "@/lib/datetime";

export interface ScheduleSlotSelection {
  fieldUnitId: string;
  date: string;
  startTime: string;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function toDateString(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(dateString: string, delta: number): string {
  const date = new Date(`${dateString}T12:00:00`);
  date.setDate(date.getDate() + delta);
  return toDateString(date);
}

export function getIsoWeekday(dateString: string): Weekday {
  const day = new Date(`${dateString}T12:00:00`).getDay();
  const isoDay = day === 0 ? 7 : day;
  return isoDay as Weekday;
}

export function parseTimeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours ?? 0) * 60 + (minutes ?? 0);
}

export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${pad(hours)}:${pad(rest)}`;
}

export function buildHourlySlots(
  openTime: string,
  closeTime: string,
): string[] {
  const slots: string[] = [];
  let current = parseTimeToMinutes(openTime);
  const end = parseTimeToMinutes(closeTime);

  while (current < end) {
    slots.push(minutesToTime(current));
    current += 60;
  }

  return slots;
}

export function formatHourLabel(time: string): string {
  return time.replace(":", ".");
}

export function formatDisplayDate(dateString: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${dateString}T12:00:00`));
}

export function filterScheduleUnits(
  units: FieldUnit[],
  fieldTypeId: string,
): FieldUnit[] {
  if (fieldTypeId === "all") return units;
  return units.filter((unit) => unit.fieldTypeId === fieldTypeId);
}

export function getEntryPlacement(
  entry: ScheduleEntry,
  slots: string[],
): { startIndex: number; span: number } | null {
  const startIndex = slots.indexOf(entry.startTime);
  if (startIndex === -1) return null;

  const span = Math.round(
    (parseTimeToMinutes(entry.endTime) - parseTimeToMinutes(entry.startTime)) /
      60,
  );
  if (span <= 0) return null;

  return { startIndex, span: Math.min(span, slots.length - startIndex) };
}

export function entriesOverlap(
  firstStart: string,
  firstEnd: string,
  secondStart: string,
  secondEnd: string,
): boolean {
  return firstStart < secondEnd && firstEnd > secondStart;
}

export function isSlotInPast(
  date: string,
  startTime: string,
  now: DateTimeParts,
): boolean {
  if (date < now.date) return true;
  return date === now.date && startTime <= now.time;
}
