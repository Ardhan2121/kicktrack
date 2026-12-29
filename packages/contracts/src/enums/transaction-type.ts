import { z } from "zod";

export const transactionTypeSchema = z.literal("payment");

export type TransactionType = z.infer<typeof transactionTypeSchema>;
