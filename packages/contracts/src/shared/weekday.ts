import { z } from "zod";

export const weekdays = [1, 2, 3, 4, 5, 6, 7] as const;

export const weekdaySchema = z.literal(weekdays);

export type Weekday = z.infer<typeof weekdaySchema>;
