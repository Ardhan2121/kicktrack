import type { Booking } from "@repo/contracts/bookings";

export type PaymentStatus = "partially_paid" | "paid";

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  partially_paid: "Partially paid",
  paid: "Paid",
};

export function getNetPayments(booking: Booking): number {
  return booking.payments
    .filter((payment) => payment.status !== "void")
    .reduce((total, payment) => total + payment.amount, 0);
}

export function getPaymentStatus(booking: Booking): PaymentStatus {
  const net = getNetPayments(booking);
  if (net < booking.totalPrice) return "partially_paid";
  return "paid";
}

export function getOutstanding(booking: Booking): number {
  return Math.max(booking.totalPrice - getNetPayments(booking), 0);
}
