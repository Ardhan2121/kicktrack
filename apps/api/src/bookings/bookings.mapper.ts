import type { Booking } from "@repo/contracts/bookings";

export interface BookingResponseRow {
  id: string;
  code: string;
  source: string;
  date: string;
  /** Snapshot jam sesi pertama-terakhir; terisi untuk booking baru, null untuk data lama. */
  startTime: string | null;
  endTime: string | null;
  status: string;
  totalPrice: number;
  minimumDownPaymentPercent: number;
  minimumDownPayment: number;
  createdAt: Date;
  customer: { id: string; name: string; phone: string; teamName: string };
  fieldType: { id: string; name: string };
  fieldUnit: { id: string; name: string };
  sessions: { startTime: string; endTime: string; pricePerSession: number }[];
  transactions: {
    id: string;
    receiptNumber: string;
    amount: number;
    status: string;
    createdAt: Date;
  }[];
  activities: {
    id: string;
    title: string;
    description: string;
    actorName: string;
    createdAt: Date;
  }[];
  createdBy: { name: string };
}

export function toBooking(row: BookingResponseRow): Booking {
  // Booking no-show/cancelled melepas sesinya (slot bebas di-rebook), jadi
  // tampilan memakai snapshot rentang gabungan berharga total.
  const sessions =
    row.sessions.length > 0
      ? row.sessions.map((session) => ({
          startTime: session.startTime,
          endTime: session.endTime,
          pricePerSession: session.pricePerSession,
        }))
      : [
          {
            startTime: row.startTime ?? "00:00",
            endTime: row.endTime ?? "00:00",
            pricePerSession: row.totalPrice,
          },
        ];
  return {
    id: row.id,
    code: row.code,
    customer: {
      id: row.customer.id,
      name: row.customer.name,
      phone: row.customer.phone,
      teamName: row.customer.teamName,
    },
    source: row.source as Booking["source"],
    fieldType: { id: row.fieldType.id, name: row.fieldType.name },
    fieldUnit: { id: row.fieldUnit.id, name: row.fieldUnit.name },
    date: row.date,
    sessions,
    status: row.status as Booking["status"],
    totalPrice: row.totalPrice,
    minimumDownPaymentPercent: row.minimumDownPaymentPercent,
    minimumDownPayment: row.minimumDownPayment,
    payments: row.transactions.map((payment) => ({
      id: payment.id,
      receiptNumber: payment.receiptNumber,
      amount: payment.amount,
      status: payment.status as Booking["payments"][number]["status"],
      createdAt: payment.createdAt.toISOString(),
    })),
    history: row.activities.map((activity) => ({
      id: activity.id,
      title: activity.title,
      description: activity.description,
      actorName: activity.actorName,
      createdAt: activity.createdAt.toISOString(),
    })),
    createdBy: row.createdBy.name,
    createdAt: row.createdAt.toISOString(),
  };
}
