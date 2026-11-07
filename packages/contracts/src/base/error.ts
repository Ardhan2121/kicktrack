import { z } from "zod";

import type {
  ChangePasswordErrorCode,
  LoginErrorCode,
} from "@repo/contracts/auth/response";
import type { BookingErrorCode } from "@repo/contracts/bookings/response";
import type { CustomerErrorCode } from "@repo/contracts/customers/response";
import type { EmployeeErrorCode } from "@repo/contracts/employees/response";
import type { FieldErrorCode } from "@repo/contracts/fields/response";
import type { PricingErrorCode } from "@repo/contracts/pricing/response";
import type { TransactionErrorCode } from "@repo/contracts/transactions/response";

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
  | BookingErrorCode
  | CustomerErrorCode
  | EmployeeErrorCode
  | FieldErrorCode
  | PricingErrorCode
  | TransactionErrorCode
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
  BOOKING_NOT_FOUND: {
    status: 404,
    message: "Booking tidak ditemukan.",
  },
  FIELD_TYPE_NOT_FOUND: {
    status: 404,
    message: "Tipe lapangan tidak ditemukan.",
  },
  SLOT_UNAVAILABLE: {
    status: 409,
    message: "Slot tidak tersedia.",
  },
  TARIFF_NOT_FOUND: {
    status: 404,
    message: "Tarif tidak ditemukan.",
  },
  INSUFFICIENT_DOWN_PAYMENT: {
    status: 400,
    message: "Uang muka kurang dari minimal DP.",
  },
  PAYMENT_EXCEEDS_TOTAL: {
    status: 400,
    message: "Pembayaran melebihi total tagihan.",
  },
  INVALID_STATUS_TRANSITION: {
    status: 400,
    message: "Status tidak dapat diubah.",
  },
  OUTSTANDING_PAYMENT_REQUIRED: {
    status: 400,
    message: "Masih ada sisa tagihan. Lunasi dulu.",
  },
  BOOKING_NOT_TODAY: {
    status: 400,
    message: "Aksi hanya bisa dilakukan pada tanggal booking.",
  },
  SESSION_NOT_STARTED: {
    status: 400,
    message: "Sesi belum dimulai.",
  },
  CUSTOMER_NOT_FOUND: {
    status: 404,
    message: "Pelanggan tidak ditemukan.",
  },
  CUSTOMER_INACTIVE: {
    status: 403,
    message: "Pelanggan sudah dinonaktifkan.",
  },
  CUSTOMER_PHONE_CONFLICT: {
    status: 409,
    message: "Nomor telepon sudah dipakai pelanggan lain.",
  },
  EMPLOYEE_EMAIL_CONFLICT: {
    status: 409,
    message: "Email sudah dipakai karyawan lain.",
  },
  EMPLOYEE_NOT_FOUND: {
    status: 404,
    message: "Karyawan tidak ditemukan.",
  },
  FIELD_TYPE_HAS_ACTIVE_UNITS: {
    status: 400,
    message: "Nonaktifkan seluruh unit aktif tipe ini sebelum menonaktifkan tipenya.",
  },
  FIELD_UNIT_NOT_FOUND: {
    status: 404,
    message: "Unit lapangan tidak ditemukan.",
  },
  PRICING_SLOTS_INVALID: {
    status: 400,
    message: "Salah satu jam berada di luar jam operasional.",
  },
  TRANSACTION_NOT_FOUND: {
    status: 404,
    message: "Transaksi tidak ditemukan.",
  },
  TRANSACTION_ALREADY_VOID: {
    status: 409,
    message: "Transaksi sudah di-void.",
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
