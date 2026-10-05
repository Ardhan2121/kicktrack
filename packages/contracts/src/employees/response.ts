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

export type Employee = z.infer<typeof employeeSchema>;
