import { z } from "zod";

export const userRoleSchema = z.enum(["owner", "employee"]);

export const loginRequestSchema = z.object({
  email: z
    .email("Masukkan alamat email yang valid.")
    .trim()
    .min(1, "Email wajib diisi."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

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

export const loginErrorSchema = z.object({
  code: loginErrorCodeSchema,
  message: z.string().min(1),
});

export type UserRole = z.infer<typeof userRoleSchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type AuthUser = z.infer<typeof authUserSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type LoginErrorCode = z.infer<typeof loginErrorCodeSchema>;
export type LoginError = z.infer<typeof loginErrorSchema>;
