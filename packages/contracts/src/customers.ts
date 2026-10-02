import { z } from "zod";

export const customerSegmentSchema = z.enum([
  "new",
  "active",
  "loyal",
  "passive",
]);
export const bookingStatusSchema = z.enum([
  "booked",
  "checked-in",
  "completed",
  "no-show",
]);
export const transactionTypeSchema = z.enum(["payment", "refund"]);
export const transactionStatusSchema = z.enum(["pending", "verified", "void"]);

export const customerFormSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter."),
  phone: z.string().trim().min(9, "Nomor telepon tidak valid."),
  email: z.union([z.literal(""), z.email("Masukkan alamat email yang valid.")]),
  teamName: z.string().trim(),
  notes: z.string().trim().max(500, "Catatan maksimal 500 karakter."),
});

const customerBookingSchema = z.object({
  id: z.string().min(1),
  date: z.iso.date(),
  time: z.string().min(1),
  field: z.string().min(1),
  status: bookingStatusSchema,
  total: z.number().nonnegative(),
  netPaid: z.number().nonnegative(),
  outstanding: z.number().nonnegative(),
});

const customerTransactionSchema = z.object({
  id: z.string().min(1),
  bookingId: z.string().min(1),
  createdAt: z.iso.datetime({ offset: true }),
  type: transactionTypeSchema,
  status: transactionStatusSchema,
  amount: z.number().positive(),
});

export const customerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  phone: z.string().regex(/^\+62\d{8,13}$/),
  email: z.union([z.literal(""), z.email()]),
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
    day: z.string(),
    time: z.string(),
  }),
  bookings: z.array(customerBookingSchema),
  transactions: z.array(customerTransactionSchema),
});

export const customersSchema = z.array(customerSchema);

export type CustomerSegment = z.infer<typeof customerSegmentSchema>;
export type CustomerFormValues = z.infer<typeof customerFormSchema>;
export type Customer = z.infer<typeof customerSchema>;
export type CustomerBooking = z.infer<typeof customerBookingSchema>;
export type CustomerTransaction = z.infer<typeof customerTransactionSchema>;
