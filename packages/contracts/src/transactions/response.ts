import { z } from "zod";

import { transactionStatusSchema } from "@repo/contracts/enums/transaction-status";
import { transactionTypeSchema } from "@repo/contracts/enums/transaction-type";

export { transactionStatusSchema } from "@repo/contracts/enums/transaction-status";
export { transactionTypeSchema } from "@repo/contracts/enums/transaction-type";
export type { TransactionStatus } from "@repo/contracts/enums/transaction-status";
export type { TransactionType } from "@repo/contracts/enums/transaction-type";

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

export type TransactionBase = z.infer<typeof transactionBaseSchema>;
export type Transaction = z.infer<typeof transactionSchema>;
