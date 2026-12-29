const DEFAULT_LOCALE = "id-ID";

const FORMATS = {
  short: { day: "2-digit", month: "2-digit", year: "numeric" },
  medium: { day: "numeric", month: "short", year: "numeric" },
  long: { day: "numeric", month: "long", year: "numeric" },
  full: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
  fullWeekday: {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  },
  mediumTime: {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  },
} as const;

export type DateFormatType = keyof typeof FORMATS;

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DEFAULT_PLACEHOLDER = "Belum ada";
const INVALID_PLACEHOLDER = "Tanggal tidak valid";

export interface DateTimeParts {
  date: string;
  time: string;
}

export function isDateOnly(value: string): boolean {
  return DATE_ONLY_PATTERN.test(value);
}

function parseDatetime(value: string): Date {
  const dateOnly = isDateOnly(value);
  return new Date(dateOnly ? `${value}T00:00:00Z` : value);
}

export function formatDate(
  value: string | null,
  formatType: DateFormatType = "medium",
  timeZone?: string,
): string {
  if (!value) return DEFAULT_PLACEHOLDER;

  const parsed = parseDatetime(value);
  if (Number.isNaN(parsed.getTime())) return INVALID_PLACEHOLDER;

  const dateOnly = isDateOnly(value);
  const options = FORMATS[formatType] ?? FORMATS.medium;
  return new Intl.DateTimeFormat(DEFAULT_LOCALE, {
    ...options,
    timeZone: dateOnly ? "UTC" : timeZone,
  }).format(parsed);
}

export function formatDateTime(value: string | null, timeZone: string): string {
  return formatDate(value, "mediumTime", timeZone);
}

export function formatMonth(year: number, monthIndex: number): string {
  return new Intl.DateTimeFormat(DEFAULT_LOCALE, {
    month: "short",
  }).format(new Date(year, monthIndex, 1));
}

export function toTimeZoneDateString(value: string, timeZone: string): string {
  const parsed = parseDatetime(value);
  if (Number.isNaN(parsed.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(parsed);
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const day = parts.find((part) => part.type === "day")?.value ?? "";

  return `${year}-${month}-${day}`;
}

export function todayDateString(timeZone: string): string {
  return toTimeZoneDateString(new Date().toISOString(), timeZone);
}

export function formatClock(time: string): string {
  return time.replace(":", ".");
}

export function formatTimeZoneShort(timeZone: string): string {
  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone,
    timeZoneName: "short",
  }).formatToParts(new Date());
  return parts.find((part) => part.type === "timeZoneName")?.value ?? timeZone;
}

export function nowParts(timeZone: string): DateTimeParts {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const value = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return {
    date: `${value("year")}-${value("month")}-${value("day")}`,
    time: `${value("hour")}:${value("minute")}`,
  };
}
