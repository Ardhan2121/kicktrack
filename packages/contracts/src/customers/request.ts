import { z } from "zod";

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
