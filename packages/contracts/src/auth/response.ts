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

export const meResponseSchema = loginResponseSchema;

export const logoutResponseSchema = z.object({
  ok: z.literal(true),
});

export const changePasswordResponseSchema = logoutResponseSchema;

export const changePasswordErrorCodeSchema = z.enum([
  "INVALID_CURRENT_PASSWORD",
]);

export const loginErrorCodeSchema = z.enum([
  "INVALID_CREDENTIALS",
  "ACCOUNT_INACTIVE",
]);

export const loginErrorSchema = errorSchema.extend({
  code: loginErrorCodeSchema,
});

export type AuthUser = z.infer<typeof authUserSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type MeResponse = z.infer<typeof meResponseSchema>;
export type LogoutResponse = z.infer<typeof logoutResponseSchema>;
export type ChangePasswordResponse = z.infer<
  typeof changePasswordResponseSchema
>;
export type ChangePasswordErrorCode = z.infer<
  typeof changePasswordErrorCodeSchema
>;
export type LoginErrorCode = z.infer<typeof loginErrorCodeSchema>;
export type LoginError = z.infer<typeof loginErrorSchema>;
