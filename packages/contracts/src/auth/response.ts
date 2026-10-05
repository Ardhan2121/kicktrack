import { z } from "zod";

import { errorSchema } from "@repo/contracts/base/error";
import { userRoleSchema } from "@repo/contracts/enums/user-role";

export const authUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.email(),
  role: userRoleSchema,
});

export const loginResponseSchema = z.object({
  user: authUserSchema,
});

export const loginErrorCodeSchema = z.enum([
  "INVALID_CREDENTIALS",
  "ACCOUNT_INACTIVE",
]);

export const loginErrorSchema = errorSchema.extend({
  code: loginErrorCodeSchema,
});

export type AuthUser = z.infer<typeof authUserSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type LoginErrorCode = z.infer<typeof loginErrorCodeSchema>;
export type LoginError = z.infer<typeof loginErrorSchema>;
