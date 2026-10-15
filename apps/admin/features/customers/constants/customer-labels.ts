import type {
  CustomerSegment,
} from "@repo/contracts/customers";

export const CUSTOMER_SEGMENT_LABELS: Record<CustomerSegment, string> = {
  new: "Baru",
  active: "Aktif",
  loyal: "Loyal",
  passive: "Pasif",
};

export const CUSTOMER_SEGMENT_ORDER: readonly CustomerSegment[] = [
  "new",
  "active",
  "loyal",
  "passive",
];

export const CUSTOMER_SEGMENT_OPTIONS = [
  { label: "Baru", value: "new" },
  { label: "Aktif", value: "active" },
  { label: "Loyal", value: "loyal" },
  { label: "Pasif", value: "passive" },
] as const;

export const CUSTOMER_STATUS_OPTIONS = [
  { label: "Aktif", value: "active" },
  { label: "Nonaktif", value: "inactive" },
] as const;

export const CUSTOMER_TABLE_COLUMN_LABELS = {
  customer: "Pelanggan",
  segment: "Segmen",
  visits: "Kunjungan",
  payments: "Pembayaran",
  lastVisit: "Kunjungan terakhir",
  status: "Status",
} as const;
