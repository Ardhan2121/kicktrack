import type { FieldUnit } from "@repo/contracts/fields";
import type { ScheduleEntry } from "@repo/contracts/schedule";
import type { Weekday } from "@repo/contracts/weekdays";

import type { DateTimeParts } from "@/lib/datetime";

export interface SlotAnchor {
  fieldTypeId: string;
  fieldUnitId: string;
  startTime: string;
}

export interface SlotSelection extends SlotAnchor {
  sessionCount: number;
}

export const MAX_SESSION_COUNT = 12;

interface ContiguousFreeSessionsParams {
  entries: ScheduleEntry[];
  fieldUnitId: string;
  slots: string[];
  fromTime: string;
  toTime: string;
}

// Hitung sesi berurutan dari anchor ke slot tujuan ( dua arah ), berhenti
// sebelum booking pertama yang menghalangi supaya rentang selalu bebas.
export function getContiguousFreeSessions({
  entries,
  fieldUnitId,
  slots,
  fromTime,
  toTime,
}: ContiguousFreeSessionsParams): number {
  const startIndex = slots.indexOf(fromTime);
  const endIndex = slots.indexOf(toTime);
  if (startIndex === -1 || endIndex === -1 || startIndex === endIndex) {
    return 1;
  }

  const step = endIndex > startIndex ? 1 : -1;
  const unitEntries = entries.filter(
    (entry) =>
      entry.fieldUnitId === fieldUnitId &&
      entry.status !== "no-show" &&
      entry.status !== "cancelled",
  );

  let count = 1;
  let current = startIndex + step;
  while (count < MAX_SESSION_COUNT) {
    const slot = slots[current];
    if (!slot) break;
    const rangeEnd = minutesToTime(parseTimeToMinutes(slot) + 60);
    const isBlocked = unitEntries.some((entry) =>
      entriesOverlap(entry.startTime, entry.endTime, slot, rangeEnd),
    );
    if (isBlocked) break;
    count += 1;
    if (current === endIndex) break;
    current += step;
  }

  return count;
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
