import { z } from "zod";

import {
  statusUpdateSchema,
  type StatusUpdate,
} from "@repo/contracts/shared/status";
import { customerPhoneSchema } from "@repo/contracts/shared/phone";

export const customerEmailSchema = z.union([
  z.literal(""),
  z.email("Masukkan alamat email yang valid."),
]);

export const customerFormSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter."),
  phone: customerPhoneSchema,
  email: customerEmailSchema,
  teamName: z.string().trim(),
  notes: z.string().trim().max(500, "Catatan maksimal 500 karakter."),
});

export type CustomerFormValues = z.infer<typeof customerFormSchema>;

export const customerStatusUpdateSchema = statusUpdateSchema;

export type CustomerStatusUpdate = StatusUpdate;

export const customerQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  isActive: z.enum(["true", "false"]).optional(),
});

export type CustomerQuery = z.infer<typeof customerQuerySchema>;

export type CreateCustomerInput = z.infer<typeof customerFormSchema>;
export type UpdateCustomerInput = z.infer<typeof customerFormSchema>;
