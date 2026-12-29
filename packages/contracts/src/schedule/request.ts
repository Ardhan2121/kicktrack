import { z } from "zod";

import { bookingStatusSchema } from "@repo/contracts/enums/booking-status";
import { timeWithMessageSchema } from "@repo/contracts/shared/time";

export const createScheduleEntryRequestSchema = z
  .object({
    fieldTypeId: z.string().min(1),
    fieldUnitId: z.string().min(1),
    date: z.iso.date(),
    startTime: timeWithMessageSchema,
    endTime: timeWithMessageSchema,
    customerName: z.string().min(1),
    status: bookingStatusSchema,
    totalPrice: z.number().int().nonnegative(),
  })
  .refine((value) => value.endTime > value.startTime, {
    message: "Jam selesai harus setelah jam mulai.",
    path: ["endTime"],
  });

export type CreateScheduleEntryRequest = z.infer<
  typeof createScheduleEntryRequestSchema
>;

export const scheduleQuerySchema = z.object({
  date: z.iso.date(),
  fieldTypeId: z.string().min(1).optional(),
});

export type ScheduleQuery = z.infer<typeof scheduleQuerySchema>;
