import { z } from "zod";

export const transactionStatusSchema = z.enum(["pending", "verified", "void"]);

export type TransactionStatus = z.infer<typeof transactionStatusSchema>;
