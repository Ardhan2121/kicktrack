import { z } from "zod";

import { errorSchema } from "@repo/contracts/base/error";
import { bookingStatusSchema } from "@repo/contracts/enums/booking-status";
import { customerSegmentSchema } from "@repo/contracts/enums/customer-segment";
import { customerPhoneSchema } from "@repo/contracts/shared/phone";
import { weekdaySchema } from "@repo/contracts/shared/weekday";
import { customerEmailSchema } from "@repo/contracts/customers/request";
import { transactionBaseSchema } from "@repo/contracts/transactions";

export { bookingStatusSchema } from "@repo/contracts/enums/booking-status";
export { customerSegmentSchema } from "@repo/contracts/enums/customer-segment";
export { customerPhoneSchema } from "@repo/contracts/shared/phone";
export type { CustomerSegment } from "@repo/contracts/enums/customer-segment";

const customerBookingSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  date: z.iso.date(),
  time: z.string().min(1),
  field: z.string().min(1),
  status: bookingStatusSchema,
  total: z.number().nonnegative(),
  netPaid: z.number().nonnegative(),
  outstanding: z.number().nonnegative(),
});

export const customerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  phone: customerPhoneSchema,
  email: customerEmailSchema,
  teamName: z.string(),
  notes: z.string(),
  isActive: z.boolean(),
  registeredAt: z.iso.datetime({ offset: true }),
  segment: customerSegmentSchema,
  statistics: z.object({
    completedBookings: z.number().int().nonnegative(),
    netPayments: z.number().nonnegative(),
    lastCompletedAt: z.union([z.iso.datetime({ offset: true }), z.null()]),
    noShows: z.number().int().nonnegative(),
  }),
  preferences: z.object({
    fieldType: z.string(),
    fieldUnit: z.string(),
    day: weekdaySchema.nullable(),
    time: z.string(),
  }),
  bookings: z.array(customerBookingSchema),
  transactions: z.array(transactionBaseSchema),
});

export const customersSchema = z.array(customerSchema);

export type Customer = z.infer<typeof customerSchema>;
export type CustomerBooking = z.infer<typeof customerBookingSchema>;

export const customerErrorCodeSchema = z.enum([
  "CUSTOMER_PHONE_CONFLICT",
  "CUSTOMER_NOT_FOUND",
  "CUSTOMER_INACTIVE",
]);

export const customerErrorSchema = errorSchema.extend({
  code: customerErrorCodeSchema,
});

export type CustomerErrorCode = z.infer<typeof customerErrorCodeSchema>;
export type CustomerError = z.infer<typeof customerErrorSchema>;
