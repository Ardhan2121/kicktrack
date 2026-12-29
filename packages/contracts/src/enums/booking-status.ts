import { z } from "zod";

export const bookingStatusSchema = z.enum([
  "booked",
  "checked-in",
  "completed",
  "no-show",
  "cancelled",
]);

export type BookingStatus = z.infer<typeof bookingStatusSchema>;
