import { z } from "zod";

import type {
  ChangePasswordErrorCode,
  LoginErrorCode,
} from "@repo/contracts/auth/response";

export const errorDetailSchema = z.object({
  field: z.string().min(1),
  message: z.string().min(1),
});

export const errorSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  details: z.array(errorDetailSchema).optional(),
});

export type ErrorDetail = z.infer<typeof errorDetailSchema>;
export type ErrorContract = z.infer<typeof errorSchema>;

// Kode error umum lintas domain (auth guard, roles guard, validation pipe).
export const commonErrorCodeSchema = z.enum([
  "FORBIDDEN",
  "UNAUTHORIZED",
  "VALIDATION_ERROR",
]);

export type CommonErrorCode = z.infer<typeof commonErrorCodeSchema>;

export type ServerErrorCode =
  | CommonErrorCode
  | LoginErrorCode
  | ChangePasswordErrorCode
  | "INTERNAL_SERVER_ERROR";

export const ERROR_CATALOG = {
  INVALID_CREDENTIALS: {
    status: 401,
    message: "Email atau kata sandi salah.",
  },
  ACCOUNT_INACTIVE: {
    status: 403,
    message: "Akun sudah nonaktif. Hubungi owner.",
  },
  INVALID_CURRENT_PASSWORD: {
    status: 401,
    message: "Kata sandi lama tidak sesuai.",
  },
  UNAUTHORIZED: {
    status: 401,
    message: "Sesi berakhir. Silakan masuk kembali.",
  },
  FORBIDDEN: {
    status: 403,
    message: "Akses ditolak untuk peran ini.",
  },
  VALIDATION_ERROR: {
    status: 400,
    message: "Data yang dikirim tidak valid.",
  },
  INTERNAL_SERVER_ERROR: {
    status: 500,
    message: "Terjadi kesalahan pada server.",
  },
} satisfies Record<ServerErrorCode, { status: number; message: string }>;
