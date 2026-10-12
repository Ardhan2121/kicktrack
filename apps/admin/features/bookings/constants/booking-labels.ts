import type { BookingSource } from "@repo/contracts/bookings";
import type { ScheduleEntryStatus } from "@repo/contracts/schedule";

export const BOOKING_SOURCE_OPTIONS: { value: BookingSource; label: string }[] =
  [
    { value: "whatsapp", label: "WhatsApp" },
    { value: "phone", label: "Telepon" },
    { value: "social-media", label: "Media sosial" },
    { value: "walk-in", label: "Datang langsung" },
    { value: "other", label: "Lainnya" },
  ];

export const BOOKING_SOURCE_LABELS: Record<BookingSource, string> = {
  whatsapp: "WhatsApp",
  phone: "Telepon",
  "social-media": "Media sosial",
  "walk-in": "Datang langsung",
  other: "Lainnya",
};

export const BOOKING_STATUS_LABELS: Record<ScheduleEntryStatus, string> = {
  booked: "Booked",
  "checked-in": "Check-in",
  completed: "Selesai",
  "no-show": "No-show",
};

export const BOOKING_STATUS_OPTIONS = [
  { label: "Booked", value: "booked" },
  { label: "Check-in", value: "checked-in" },
  { label: "Selesai", value: "completed" },
  { label: "No-show", value: "no-show" },
] as const;

export const BOOKING_TABLE_COLUMN_LABELS = {
  date: "Tanggal",
  code: "Kode booking",
  customer: "Pelanggan",
  field: "Lapangan",
  totalPrice: "Total",
  status: "Status",
  paymentStatus: "Pembayaran",
} as const;
