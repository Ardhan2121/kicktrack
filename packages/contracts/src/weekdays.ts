import { z } from "zod";

export const weekdays = [1, 2, 3, 4, 5, 6, 7] as const;

export const weekdaySchema = z.literal(weekdays);

export type Weekday = z.infer<typeof weekdaySchema>;

export const weekdayLabels = {
  1: { long: "Senin", short: "Sen" },
  2: { long: "Selasa", short: "Sel" },
  3: { long: "Rabu", short: "Rab" },
  4: { long: "Kamis", short: "Kam" },
  5: { long: "Jumat", short: "Jum" },
  6: { long: "Sabtu", short: "Sab" },
  7: { long: "Minggu", short: "Min" },
} as const satisfies Record<Weekday, { long: string; short: string }>;
