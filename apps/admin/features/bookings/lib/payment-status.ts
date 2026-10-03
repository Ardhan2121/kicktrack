import type { Booking } from "@repo/contracts/bookings";

export type PaymentStatus = "unpaid" | "partially_paid" | "paid" | "overpaid";

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  partially_paid: "Partially paid",
  paid: "Paid",
  overpaid: "Overpaid",
};

export function getNetPayments(booking: Booking): number {
  return booking.payments
    .filter((payment) => payment.status === "verified")
    .reduce((total, payment) => total + payment.amount, 0);
}

export function getPaymentStatus(booking: Booking): PaymentStatus {
  const net = getNetPayments(booking);
  if (net === 0) return "unpaid";
  if (net < booking.totalPrice) return "partially_paid";
  if (net === booking.totalPrice) return "paid";
  return "overpaid";
}
