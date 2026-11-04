import { z } from "zod";

import { errorSchema } from "@repo/contracts/base/error";
import { scheduleEntryStatusSchema } from "@repo/contracts/schedule";
import { transactionStatusSchema } from "@repo/contracts/transactions";
import { bookingSourceSchema } from "@repo/contracts/enums/booking-source";
import { customerPhoneSchema } from "@repo/contracts/shared/phone";
import { timeSchema } from "@repo/contracts/shared/time";

export { bookingSourceSchema } from "@repo/contracts/enums/booking-source";
export type { BookingSource } from "@repo/contracts/enums/booking-source";

export const bookingSessionSchema = z.object({
  startTime: timeSchema,
  endTime: timeSchema,
  pricePerSession: z.number().int().positive(),
});

export const bookingPaymentSchema = z.object({
  id: z.string().min(1),
  receiptNumber: z.string().min(1),
  amount: z.number().int().positive(),
  status: transactionStatusSchema,
  createdAt: z.iso.datetime({ offset: true }),
});

export const bookingHistorySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  actorName: z.string().min(1),
  createdAt: z.iso.datetime({ offset: true }),
});

export const bookingSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  customer: z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    phone: customerPhoneSchema,
    teamName: z.string(),
  }),
  source: bookingSourceSchema,
  fieldType: z.object({
    id: z.string().min(1),
    name: z.string().min(1),
  }),
  fieldUnit: z.object({
    id: z.string().min(1),
    name: z.string().min(1),
  }),
  date: z.iso.date(),
  sessions: z.array(bookingSessionSchema).min(1),
  status: scheduleEntryStatusSchema,
  totalPrice: z.number().int().nonnegative(),
  minimumDownPaymentPercent: z.number().min(0).max(100),
  minimumDownPayment: z.number().int().nonnegative(),
  payments: z.array(bookingPaymentSchema),
  history: z.array(bookingHistorySchema),
  createdBy: z.string().min(1),
  createdAt: z.iso.datetime({ offset: true }),
});

export const bookingsSchema = z.array(bookingSchema);

export type Booking = z.infer<typeof bookingSchema>;

export const availabilitySessionSchema = z.object({
  startTime: timeSchema,
  endTime: timeSchema,
  pricePerSession: z.number().int().positive(),
});

export const availabilityResponseSchema = z.object({
  isAvailable: z.boolean(),
  sessions: z.array(availabilitySessionSchema),
  totalPrice: z.number().int().nonnegative(),
  minimumDownPaymentPercent: z.number().min(0).max(100),
  minimumDownPayment: z.number().int().nonnegative(),
  availableUnitIds: z.array(z.string().min(1)),
  unavailableReason: z.string().min(1).optional(),
});

export type AvailabilitySession = z.infer<typeof availabilitySessionSchema>;
export type AvailabilityResponse = z.infer<typeof availabilityResponseSchema>;

export const bookingErrorCodeSchema = z.enum([
  "BOOKING_NOT_FOUND",
  "FIELD_TYPE_NOT_FOUND",
  "SLOT_UNAVAILABLE",
  "TARIFF_NOT_FOUND",
  "INSUFFICIENT_DOWN_PAYMENT",
  "PAYMENT_EXCEEDS_TOTAL",
  "INVALID_STATUS_TRANSITION",
  "OUTSTANDING_PAYMENT_REQUIRED",
  "BOOKING_NOT_TODAY",
  "SESSION_NOT_STARTED",
  "CUSTOMER_NOT_FOUND",
  "CUSTOMER_INACTIVE",
]);

export const bookingErrorSchema = errorSchema.extend({
  code: bookingErrorCodeSchema,
});

export type BookingErrorCode = z.infer<typeof bookingErrorCodeSchema>;
export type BookingError = z.infer<typeof bookingErrorSchema>;
