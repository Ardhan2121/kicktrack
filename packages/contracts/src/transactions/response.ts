import { z } from "zod";

import { errorSchema } from "@repo/contracts/base/error";
import { transactionStatusSchema } from "@repo/contracts/enums/transaction-status";
import { transactionTypeSchema } from "@repo/contracts/enums/transaction-type";

export { transactionStatusSchema } from "@repo/contracts/enums/transaction-status";
export { transactionTypeSchema } from "@repo/contracts/enums/transaction-type";
export type { TransactionStatus } from "@repo/contracts/enums/transaction-status";
export type { TransactionType } from "@repo/contracts/enums/transaction-type";

export const transactionBaseSchema = z.object({
  id: z.string().min(1),
  receiptNumber: z.string().min(1),
  bookingId: z.string().min(1),
  bookingCode: z.string().min(1),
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

export const transactionErrorCodeSchema = z.enum([
  "TRANSACTION_NOT_FOUND",
  "TRANSACTION_ALREADY_VOID",
]);

export const transactionErrorSchema = errorSchema.extend({
  code: transactionErrorCodeSchema,
});

export type TransactionErrorCode = z.infer<typeof transactionErrorCodeSchema>;
export type TransactionError = z.infer<typeof transactionErrorSchema>;
