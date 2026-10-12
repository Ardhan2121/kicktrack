import { z } from "zod";

import { transactionTypeSchema } from "@repo/contracts/enums/transaction-type";

export const createTransactionRequestSchema = z.object({
  bookingId: z.string().min(1, "ID booking wajib diisi."),
  type: transactionTypeSchema,
  amount: z.number().positive("Nominal harus lebih dari 0."),
  customer: z.object({
    name: z.string().trim().min(1, "Nama pelanggan wajib diisi."),
    teamName: z.string(),
  }),
});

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

export const verifyTransactionRequestSchema = z.object({
  id: z.string().min(1, "ID transaksi wajib diisi."),
});

export type VerifyTransactionRequest = z.infer<
  typeof verifyTransactionRequestSchema
>;
