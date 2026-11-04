import type { ChangePasswordErrorCode } from "@repo/contracts/auth";
import type { LoginErrorCode } from "@repo/contracts/auth";
import type { CommonErrorCode } from "@repo/contracts/base/error";
import type { BookingErrorCode } from "@repo/contracts/bookings";
import type { CustomerErrorCode } from "@repo/contracts/customers";
import type { EmployeeErrorCode } from "@repo/contracts/employees";
import type { FieldErrorCode } from "@repo/contracts/fields";
import type { PricingErrorCode } from "@repo/contracts/pricing";
import type { TransactionErrorCode } from "@repo/contracts/transactions";

// Kode buatan sisi frontend (lib/api/client.ts), bukan dari backend.
export type ClientErrorCode = "NETWORK_ERROR" | "INVALID_RESPONSE" | "UNKNOWN";

export type AppErrorCode =
  | LoginErrorCode
  | ChangePasswordErrorCode
  | BookingErrorCode
  | CustomerErrorCode
  | EmployeeErrorCode
  | FieldErrorCode
  | PricingErrorCode
  | TransactionErrorCode
  | CommonErrorCode
  | ClientErrorCode;

// Satu-satunya tempat menambah/mengubah pesan error user.
// Wajib exhaustive: kode baru di contracts tanpa pesan di sini = type error.
export const ERROR_MESSAGES: Record<AppErrorCode, string> = {
  INVALID_CREDENTIALS: "Email atau kata sandi salah.",
  INVALID_CURRENT_PASSWORD: "Kata sandi lama tidak sesuai.",
  ACCOUNT_INACTIVE: "Akun sudah nonaktif. Hubungi owner.",
  BOOKING_NOT_FOUND: "Booking tidak ditemukan.",
  FIELD_TYPE_NOT_FOUND: "Data sudah berubah, memuat ulang daftar.",
  SLOT_UNAVAILABLE: "Slot baru saja dipesan pelanggan lain.",
  TARIFF_NOT_FOUND: "Tarif tidak ditemukan.",
  INSUFFICIENT_DOWN_PAYMENT: "Uang muka kurang dari minimal DP.",
  PAYMENT_EXCEEDS_TOTAL: "Pembayaran melebihi total tagihan.",
  INVALID_STATUS_TRANSITION: "Status tidak dapat diubah.",
  OUTSTANDING_PAYMENT_REQUIRED: "Masih ada sisa tagihan. Lunasi dulu.",
  BOOKING_NOT_TODAY: "Aksi hanya bisa dilakukan pada tanggal booking.",
  SESSION_NOT_STARTED: "Sesi belum dimulai.",
  CUSTOMER_NOT_FOUND: "Data sudah berubah, memuat ulang daftar.",
  CUSTOMER_INACTIVE: "Pelanggan sudah dinonaktifkan.",
  CUSTOMER_PHONE_CONFLICT: "Nomor telepon sudah dipakai pelanggan lain.",
  EMPLOYEE_EMAIL_CONFLICT: "Email sudah dipakai karyawan lain.",
  EMPLOYEE_NOT_FOUND: "Data sudah berubah, memuat ulang daftar.",
  PRICING_SLOTS_INVALID: "Salah satu jam berada di luar jam operasional.",
  FIELD_TYPE_HAS_ACTIVE_UNITS: "Nonaktifkan dulu semua unit aktif tipe ini.",
  FIELD_UNIT_NOT_FOUND: "Data sudah berubah, memuat ulang daftar.",
  TRANSACTION_NOT_FOUND: "Transaksi tidak ditemukan.",
  TRANSACTION_ALREADY_VOID: "Transaksi sudah di-void.",
  FORBIDDEN: "Tidak punya akses untuk melakukan aksi ini.",
  UNAUTHORIZED: "Sesi berakhir, silakan login ulang.",
  VALIDATION_ERROR: "Data tidak valid, periksa kembali isian.",
  NETWORK_ERROR: "Tidak dapat menghubungi server.",
  INVALID_RESPONSE: "Respons server tidak sesuai kontrak.",
  UNKNOWN: "Terjadi kesalahan.",
};

export const FALLBACK_ERROR_MESSAGE = "Gagal menyimpan. Silakan coba lagi.";
