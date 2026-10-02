import { z } from "zod";

export const employeeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.email(),
  role: z.literal("employee"),
  isActive: z.boolean(),
  createdAt: z.iso.datetime({ offset: true }),
});

export const employeesSchema = z.array(employeeSchema);

export const createEmployeeSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter."),
  email: z.email("Masukkan alamat email yang valid.").trim(),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export const updateEmployeeSchema = createEmployeeSchema.omit({
  password: true,
});

export const employeeStatusUpdateSchema = z.object({
  isActive: z.boolean(),
});

export type Employee = z.infer<typeof employeeSchema>;
export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
export type EmployeeStatusUpdate = z.infer<typeof employeeStatusUpdateSchema>;
