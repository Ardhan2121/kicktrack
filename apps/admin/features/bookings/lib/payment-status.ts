import type { Booking } from "@repo/contracts/bookings";

import type { PaymentSettlement } from "@/lib/labels";

export type PaymentStatus = PaymentSettlement;

export function getNetPayments(booking: Booking): number {
  return booking.payments
    .filter((payment) => payment.status !== "void")
    .reduce((total, payment) => total + payment.amount, 0);
}

/** Booking no-show/cancelled: DP hangus, sisa tagihan dihapus. */
export function isReleasedStatus(status: Booking["status"]): boolean {
  return status === "no-show" || status === "cancelled";
}

export function getPaymentStatus(booking: Booking): PaymentStatus {
  if (isReleasedStatus(booking.status)) return "written_off";
  const net = getNetPayments(booking);
  if (net < booking.totalPrice) return "partially_paid";
  return "paid";
}

export function getOutstanding(booking: Booking): number {
  return Math.max(booking.totalPrice - getNetPayments(booking), 0);
}
