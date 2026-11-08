import type { BookingStatus } from "@repo/contracts/enums/booking-status";
import { classifyCustomerSegment } from "@repo/contracts/enums/customer-segment";
import type { Customer, CustomerBooking } from "@repo/contracts/customers";
import type { Weekday } from "@repo/contracts/shared/weekday";
import type { TransactionBase } from "@repo/contracts/transactions/response";

import { getIsoWeekday } from "../common/utils/time.js";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export interface SessionRow {
  startTime: string;
  endTime: string;
}

export interface TransactionRow {
  id: string;
  receiptNumber: string;
  bookingId: string;
  createdAt: Date;
  type: string;
  status: string;
  amount: number;
}

export interface BookingRow {
  id: string;
  code: string;
  date: string;
  status: string;
  totalPrice: number;
  fieldType: { name: string };
  fieldUnit: { name: string };
  sessions: SessionRow[];
  transactions: TransactionRow[];
}

export interface CustomerRow {
  id: string;
  name: string;
  phone: string;
  email: string;
  teamName: string;
  notes: string;
  isActive: boolean;
  createdAt: Date;
  bookings: BookingRow[];
}

export const historyInclude = {
  bookings: {
    include: {
      sessions: true,
      transactions: true,
      fieldType: true,
      fieldUnit: true,
    },
    orderBy: { date: "desc" as const },
  },
};

export function toCustomer(row: CustomerRow, now: Date = new Date()): Customer {
  const completed = row.bookings.filter(
    (booking) => booking.status === "completed",
  );
  const cutoff = now.getTime() - THIRTY_DAYS_MS;
  const recentCompleted = completed.filter(
    (booking) => toDateMs(booking.date) >= cutoff,
  );
  const completedDates = completed.map((booking) => booking.date).sort();
  const lastDate = completedDates[completedDates.length - 1];
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    teamName: row.teamName,
    notes: row.notes,
    isActive: row.isActive,
    registeredAt: row.createdAt.toISOString(),
    segment: classifyCustomerSegment(
      {
        completedCount: completed.length,
        recentCompletedCount: recentCompleted.length,
        registeredAt: row.createdAt,
      },
      now,
    ),
    statistics: {
      completedBookings: completed.length,
      netPayments: row.bookings.reduce(
        (sum, booking) => sum + netPaid(booking),
        0,
      ),
      lastCompletedAt:
        lastDate !== undefined ? `${lastDate}T00:00:00.000Z` : null,
      noShows: row.bookings.filter((booking) => booking.status === "no-show")
        .length,
    },
    preferences: toPreferences(completed.length > 0 ? completed : row.bookings),
    bookings: row.bookings.map((booking) => toBooking(booking)),
    transactions: row.bookings.flatMap((booking) =>
      booking.transactions.map((transaction) =>
        toTransaction(transaction, booking.code),
      ),
    ),
  };
}

function toBooking(booking: BookingRow): CustomerBooking {
  const paid = netPaid(booking);
  return {
    id: booking.id,
    code: booking.code,
    date: booking.date,
    time: toTimeLabel(booking.sessions),
    field: booking.fieldUnit.name,
    status: booking.status as BookingStatus,
    total: booking.totalPrice,
    netPaid: paid,
    outstanding: Math.max(0, booking.totalPrice - paid),
  };
}

function toTransaction(
  transaction: TransactionRow,
  bookingCode: string,
): TransactionBase {
  return {
    id: transaction.id,
    receiptNumber: transaction.receiptNumber,
    bookingId: transaction.bookingId,
    bookingCode,
    createdAt: transaction.createdAt.toISOString(),
    type: transaction.type as TransactionBase["type"],
    status: transaction.status as TransactionBase["status"],
    amount: transaction.amount,
  };
}

function netPaid(booking: BookingRow): number {
  return booking.transactions
    .filter((transaction) => transaction.status !== "void")
    .filter(
      (transaction) =>
        transaction.type === "payment" ||
        // Backward-compat: booking lama bertipe "down-payment".
        transaction.type === "down-payment",
    )
    .reduce((sum, transaction) => sum + transaction.amount, 0);
}

function toPreferences(bookings: BookingRow[]): Customer["preferences"] {
  return {
    fieldType: mode(bookings.map((booking) => booking.fieldType.name)),
    fieldUnit: mode(bookings.map((booking) => booking.fieldUnit.name)),
    day: isoWeekdayMode(
      bookings.map((booking) => getIsoWeekday(booking.date) as Weekday),
    ),
    time: mode(
      bookings.flatMap((booking) =>
        [...booking.sessions]
          .sort((a, b) => a.startTime.localeCompare(b.startTime))
          .slice(0, 1)
          .map((session) => session.startTime),
      ),
    ),
  };
}

function toTimeLabel(sessions: SessionRow[]): string {
  if (sessions.length === 0) return "-";
  const sorted = [...sessions].sort((a, b) =>
    a.startTime.localeCompare(b.startTime),
  );
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (!first || !last) return "-";
  return `${first.startTime}-${last.endTime}`;
}

function isoWeekdayMode(days: Weekday[]): Weekday | null {
  const counts = new Map<Weekday, number>();
  let best: Weekday | null = null;
  let bestCount = 0;
  for (const day of days) {
    const count = (counts.get(day) ?? 0) + 1;
    counts.set(day, count);
    if (count > bestCount) {
      best = day;
      bestCount = count;
    }
  }
  return bestCount > 0 ? best : null;
}

function toDateMs(date: string): number {
  return new Date(`${date}T00:00:00Z`).getTime();
}

function mode(values: string[]): string {
  const counts = new Map<string, number>();
  let best = "";
  let bestCount = 0;
  for (const value of values) {
    if (!value) continue;
    const count = (counts.get(value) ?? 0) + 1;
    counts.set(value, count);
    if (count > bestCount) {
      best = value;
      bestCount = count;
    }
  }
  return best;
}
