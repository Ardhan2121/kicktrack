import { z } from "zod";

import {
  statusUpdateSchema,
  type StatusUpdate,
} from "@repo/contracts/shared/status";

export const createEmployeeSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter."),
  email: z.email("Masukkan alamat email yang valid.").trim(),
  password: z.string().min(8, "Kata sandi minimal 8 karakter."),
});

export const updateEmployeeSchema = createEmployeeSchema.omit({
  password: true,
});

export const employeeStatusUpdateSchema = statusUpdateSchema;

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
export type EmployeeStatusUpdate = StatusUpdate;
