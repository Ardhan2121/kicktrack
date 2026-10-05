import type {
  TransactionStatus,
  TransactionType,
} from "@repo/contracts/transactions";

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  payment: "Payment",
  refund: "Refund",
};

export const TRANSACTION_STATUS_LABELS: Record<TransactionStatus, string> = {
  pending: "Pending",
  verified: "Verified",
  void: "Void",
};

export const TRANSACTION_TYPE_OPTIONS = [
  { label: "Payment", value: "payment" },
  { label: "Refund", value: "refund" },
] as const;

export const TRANSACTION_STATUS_OPTIONS = [
  { label: "Pending", value: "pending" },
  { label: "Verified", value: "verified" },
  { label: "Void", value: "void" },
] as const;

export const TRANSACTION_TABLE_COLUMN_LABELS = {
  createdAt: "Waktu",
  id: "ID transaksi",
  bookingId: "Booking",
  customer: "Pelanggan",
  type: "Jenis",
  status: "Status",
  amount: "Nominal",
} as const;
