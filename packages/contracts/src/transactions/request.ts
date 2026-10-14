import { z } from "zod";

export const createTransactionRequestSchema = z.object({
  bookingId: z.string().min(1, "ID booking wajib diisi."),
  amount: z.number().positive("Nominal harus lebih dari 0."),
  customer: z.object({
    name: z.string().trim().min(1, "Nama pelanggan wajib diisi."),
    teamName: z.string(),
  }),
});

export const addPaymentSchema = z.object({
  bookingId: z.string().min(1, "ID booking wajib diisi."),
  amount: z.number().int().positive("Nominal harus lebih dari 0."),
});

export type AddPaymentRequest = z.infer<typeof addPaymentSchema>;

export const voidTransactionRequestSchema = z.object({
  id: z.string().min(1, "ID transaksi wajib diisi."),
  reason: z.string().trim().min(1, "Alasan void wajib diisi."),
});

export type CreateTransactionRequest = z.infer<
  typeof createTransactionRequestSchema
>;
export type VoidTransactionRequest = z.infer<
  typeof voidTransactionRequestSchema
>;
