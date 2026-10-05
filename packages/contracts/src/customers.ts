import { parsePhoneNumberFromString } from "libphonenumber-js";
import { z } from "zod";

import { transactionBaseSchema } from "@repo/contracts/transactions";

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

export const customerPhoneSchema = z
  .string()
  .trim()
  .min(1, "Nomor telepon wajib diisi.")
  .refine(
    (value) => {
      const parsed = parsePhoneNumberFromString(value.trim());
      return (
        parsed?.isValid() === true &&
        parsed.country === "ID" &&
        parsed.nationalNumber.length >= 8 &&
        parsed.nationalNumber.length <= 13
      );
    },
    { message: "Gunakan nomor telepon Indonesia yang valid." },
  );

export const customerFormSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter."),
  phone: customerPhoneSchema,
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

export const customerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  phone: customerPhoneSchema,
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
  transactions: z.array(transactionBaseSchema),
});

export const customersSchema = z.array(customerSchema);

export type CustomerSegment = z.infer<typeof customerSegmentSchema>;
export type CustomerFormValues = z.infer<typeof customerFormSchema>;
export type Customer = z.infer<typeof customerSchema>;
export type CustomerBooking = z.infer<typeof customerBookingSchema>;
export type CustomerTransaction = z.infer<typeof transactionBaseSchema>;
