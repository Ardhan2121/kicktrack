import type {
  TransactionStatus,
  TransactionType,
} from "@repo/contracts/transactions";

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  payment: "Payment",
};

export const TRANSACTION_STATUS_LABELS: Record<TransactionStatus, string> = {
  verified: "Verified",
  void: "Void",
};

export const TRANSACTION_TYPE_OPTIONS = [
  { label: "Payment", value: "payment" },
] as const;

export const TRANSACTION_STATUS_OPTIONS = [
  { label: "Verified", value: "verified" },
  { label: "Void", value: "void" },
] as const;

export const TRANSACTION_TABLE_COLUMN_LABELS = {
  createdAt: "Waktu",
  receiptNumber: "Kwitansi",
  bookingCode: "Kode booking",
  customer: "Pelanggan",
  type: "Jenis",
  status: "Status",
  amount: "Nominal",
} as const;
