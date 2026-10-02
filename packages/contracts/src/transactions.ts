import { z } from "zod";

export const transactionTypeSchema = z.enum(["payment", "refund"]);
export const transactionStatusSchema = z.enum(["pending", "verified", "void"]);

export const transactionBaseSchema = z.object({
  id: z.string().min(1),
  bookingId: z.string().min(1),
  createdAt: z.iso.datetime({ offset: true }),
  type: transactionTypeSchema,
  status: transactionStatusSchema,
  amount: z.number().positive(),
});

export const transactionCustomerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  teamName: z.string(),
});

export const transactionSchema = transactionBaseSchema.extend({
  customer: transactionCustomerSchema,
});

export const transactionsSchema = z.array(transactionSchema);

export type TransactionType = z.infer<typeof transactionTypeSchema>;
export type TransactionStatus = z.infer<typeof transactionStatusSchema>;
export type Transaction = z.infer<typeof transactionSchema>;
