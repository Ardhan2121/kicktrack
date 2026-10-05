import { z } from "zod";

export const transactionTypeSchema = z.enum(["payment", "refund"]);

export type TransactionType = z.infer<typeof transactionTypeSchema>;
