import { z } from "zod";

import { errorSchema } from "@repo/contracts/base/error";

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

export const employeeErrorCodeSchema = z.enum([
  "EMPLOYEE_EMAIL_CONFLICT",
  "EMPLOYEE_NOT_FOUND",
]);

export const employeeErrorSchema = errorSchema.extend({
  code: employeeErrorCodeSchema,
});

export type EmployeeErrorCode = z.infer<typeof employeeErrorCodeSchema>;
export type EmployeeError = z.infer<typeof employeeErrorSchema>;
