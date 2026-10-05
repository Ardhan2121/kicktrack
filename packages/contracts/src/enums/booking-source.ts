import { z } from "zod";

export const bookingSourceSchema = z.enum([
  "whatsapp",
  "phone",
  "social-media",
  "walk-in",
  "other",
]);

export type BookingSource = z.infer<typeof bookingSourceSchema>;
