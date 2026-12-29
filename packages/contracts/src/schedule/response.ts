import { z } from "zod";

import { createScheduleEntryRequestSchema } from "@repo/contracts/schedule/request";

export { bookingStatusSchema as scheduleEntryStatusSchema } from "@repo/contracts/enums/booking-status";
export type { BookingStatus as ScheduleEntryStatus } from "@repo/contracts/enums/booking-status";

export const scheduleEntrySchema = z
  .object({
    id: z.string().min(1),
    bookingId: z.string().min(1),
    code: z.string().min(1),
  })
  .and(createScheduleEntryRequestSchema);

export const scheduleDataSchema = z.object({
  entries: z.array(scheduleEntrySchema),
});

export type ScheduleEntry = z.infer<typeof scheduleEntrySchema>;
export type ScheduleData = z.infer<typeof scheduleDataSchema>;
