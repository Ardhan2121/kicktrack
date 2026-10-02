import { z } from "zod";

const scheduleTimeSchema = z.iso.time({
  precision: -1,
  message: "Format jam tidak valid, gunakan HH:MM.",
});

export const scheduleEntryStatusSchema = z.enum([
  "booked",
  "checked-in",
  "completed",
  "no-show",
]);

export const scheduleEntrySchema = z
  .object({
    id: z.string().min(1),
    fieldTypeId: z.string().min(1),
    fieldUnitId: z.string().min(1),
    date: z.iso.date(),
    startTime: scheduleTimeSchema,
    endTime: scheduleTimeSchema,
    customerName: z.string().min(1),
    status: scheduleEntryStatusSchema,
    totalPrice: z.number().int().nonnegative(),
  })
  .refine((value) => value.endTime > value.startTime, {
    message: "Jam selesai harus setelah jam mulai.",
    path: ["endTime"],
  });

export const scheduleDataSchema = z.object({
  entries: z.array(scheduleEntrySchema),
});

export type ScheduleEntryStatus = z.infer<typeof scheduleEntryStatusSchema>;
export type ScheduleEntry = z.infer<typeof scheduleEntrySchema>;
export type ScheduleData = z.infer<typeof scheduleDataSchema>;
