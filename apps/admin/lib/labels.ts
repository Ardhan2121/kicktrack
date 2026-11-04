import type { BookingSource } from "@repo/contracts/bookings";
import type { CustomerSegment } from "@repo/contracts/customers";
import type { ScheduleEntryStatus } from "@repo/contracts/schedule";
import type {
  TransactionStatus,
  TransactionType,
} from "@repo/contracts/transactions";

export type LabelOption<K extends string> = {
  label: string;
  value: K;
};

export function toOptions<K extends string>(
  labels: Record<K, string>,
): LabelOption<K>[] {
  return (Object.entries(labels) as Array<[K, string]>).map(
    ([value, label]) => ({ label, value }),
  );
}

export type EntityStatus = "active" | "inactive";

export const ENTITY_STATUS_LABELS: Record<EntityStatus, string> = {
  active: "Aktif",
  inactive: "Nonaktif",
};

export const ENTITY_STATUS_OPTIONS = toOptions(ENTITY_STATUS_LABELS);

export const BOOKING_STATUS_LABELS: Record<ScheduleEntryStatus, string> = {
  booked: "Dijadwalkan",
  "checked-in": "Masuk",
  completed: "Selesai",
  "no-show": "Absen",
  cancelled: "Dibatalkan",
};

export const BOOKING_STATUS_OPTIONS = toOptions(BOOKING_STATUS_LABELS);

export const BOOKING_SOURCE_LABELS: Record<BookingSource, string> = {
  whatsapp: "WhatsApp",
  phone: "Telepon",
  "social-media": "Media sosial",
  "walk-in": "Datang langsung",
  other: "Lainnya",
};

export const BOOKING_SOURCE_OPTIONS = toOptions(BOOKING_SOURCE_LABELS);

export type PaymentSettlement = "partially_paid" | "paid" | "written_off";

export const PAYMENT_SETTLEMENT_LABELS: Record<PaymentSettlement, string> = {
  paid: "Lunas",
  partially_paid: "Belum lunas",
  written_off: "Hangus",
};

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  payment: "Pembayaran",
};

export const TRANSACTION_TYPE_OPTIONS = toOptions(TRANSACTION_TYPE_LABELS);

export const TRANSACTION_STATUS_LABELS: Record<TransactionStatus, string> = {
  verified: "Valid",
  void: "Dibatalkan",
};

export const TRANSACTION_STATUS_OPTIONS = toOptions(TRANSACTION_STATUS_LABELS);

export const CUSTOMER_SEGMENT_LABELS: Record<CustomerSegment, string> = {
  new: "Baru",
  active: "Aktif",
  loyal: "Loyal",
  passive: "Pasif",
};

export const CUSTOMER_SEGMENT_OPTIONS = toOptions(CUSTOMER_SEGMENT_LABELS);

export const CUSTOMER_STATUS_OPTIONS = ENTITY_STATUS_OPTIONS;

export const BOOKING_TABLE_COLUMN_LABELS = {
  date: "Tanggal",
  code: "Kode",
  customer: "Pelanggan",
  field: "Lapangan",
  totalPrice: "Total",
  status: "Status",
  paymentStatus: "Pembayaran",
} as const;

export const CUSTOMER_TABLE_COLUMN_LABELS = {
  customer: "Pelanggan",
  segment: "Segmen",
  visits: "Kunjungan",
  payments: "Pembayaran",
  lastVisit: "Terakhir main",
  status: "Status",
} as const;

export const TRANSACTION_TABLE_COLUMN_LABELS = {
  createdAt: "Waktu",
  receiptNumber: "Kwitansi",
  bookingCode: "Kode",
  customer: "Pelanggan",
  type: "Jenis",
  status: "Status",
  amount: "Nominal",
} as const;

export const EMPLOYEE_TABLE_COLUMN_LABELS = {
  employee: "Karyawan",
  createdAt: "Dibuat",
  status: "Status",
} as const;
