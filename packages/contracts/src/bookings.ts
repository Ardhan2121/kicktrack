import { z } from "zod";

import { scheduleEntryStatusSchema } from "@repo/contracts/schedule";
import { transactionStatusSchema } from "@repo/contracts/transactions";

const bookingTimeSchema = z.iso.time({ precision: -1 });

export const bookingSourceSchema = z.enum([
  "whatsapp",
  "phone",
  "social-media",
  "walk-in",
  "other",
]);

export const bookingSessionSchema = z.object({
  startTime: bookingTimeSchema,
  endTime: bookingTimeSchema,
  pricePerSession: z.number().int().positive(),
});

export const bookingPaymentSchema = z.object({
  id: z.string().min(1),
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
  customer: z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    phone: z.string().min(1),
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

export const bookingPrefillSchema = z.object({
  fieldTypeId: z.string().optional(),
  fieldUnitId: z.string().optional(),
  date: z.iso.date().optional(),
  startTime: bookingTimeSchema.optional(),
  sessionCount: z.coerce.number().int().min(1).max(12).optional(),
});

export const bookingsSchema = z.array(bookingSchema);

export type BookingSource = z.infer<typeof bookingSourceSchema>;
export type Booking = z.infer<typeof bookingSchema>;
export type BookingPrefill = z.infer<typeof bookingPrefillSchema>;
