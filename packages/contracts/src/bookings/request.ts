import { z } from "zod";

import { bookingSourceSchema } from "@repo/contracts/enums/booking-source";
import { onTheHourTimeSchema, timeSchema } from "@repo/contracts/shared/time";

export const bookingPrefillSchema = z.object({
  fieldTypeId: z.string().optional(),
  fieldUnitId: z.string().optional(),
  date: z.iso.date().optional(),
  startTime: timeSchema.optional(),
  sessionCount: z.coerce.number().int().min(1).max(12).optional(),
});

export type BookingPrefill = z.infer<typeof bookingPrefillSchema>;

export const availabilityQuerySchema = z.object({
  date: z.iso.date(),
  fieldTypeId: z.string().min(1, "Tipe lapangan wajib diisi."),
  startTime: onTheHourTimeSchema,
  sessions: z.coerce.number().int().min(1).max(12),
});

export type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>;

export const createBookingSchema = z.object({
  customerId: z.string().min(1, "Pilih pelanggan."),
  source: bookingSourceSchema,
  fieldTypeId: z.string().min(1, "Tipe lapangan wajib diisi."),
  fieldUnitId: z.string().min(1).optional(),
  date: z.iso.date(),
  startTime: onTheHourTimeSchema,
  sessionCount: z.coerce.number().int().min(1).max(12),
  paymentAmount: z
    .number()
    .int()
    .positive("Nominal pembayaran harus lebih dari 0."),
});

export type CreateBookingRequest = z.infer<typeof createBookingSchema>;

export const bookingStatusTransitionSchema = z.object({
  status: z.enum(["checked-in", "completed", "no-show", "cancelled"]),
});

export type BookingStatusTransition = z.infer<
  typeof bookingStatusTransitionSchema
>;
