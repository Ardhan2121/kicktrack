import type {
  ReportFieldRow,
  ReportResponse,
  ReportSummary,
} from "@repo/contracts/reports";
import type { VenueOperatingHour } from "@repo/contracts/venue/response";

import {
  getIsoWeekday,
  parseTimeToMinutes,
  toTzDate,
} from "../common/utils/time.js";

export interface ReportBookingRow {
  id: string;
  code: string;
  date: string;
  status: string;
  totalPrice: number;
  fieldUnitId: string;
  fieldUnit: { name: string };
  customer: { name: string };
  sessions: Array<{
    fieldUnitId: string;
    date: string;
    startTime: string;
    endTime: string;
  }>;
  transactions: Array<{
    status: string;
    type: string;
    amount: number;
  }>;
}

export interface ReportUnitRow {
  id: string;
  name: string;
  isActive: boolean;
  fieldType: { name: string };
}

function eachDate(start: string, end: string): string[] {
  const dates: string[] = [];
  let current = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  while (current.getTime() <= last.getTime()) {
    dates.push(current.toISOString().slice(0, 10));
    current = new Date(current.getTime() + 24 * 60 * 60 * 1000);
  }
  return dates;
}

function timeLabel(sessions: { startTime: string; endTime: string }[]): string {
  if (sessions.length === 0) return "-";
  const sorted = [...sessions].sort((a, b) =>
    a.startTime.localeCompare(b.startTime),
  );
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (!first || !last) return "-";
  return `${first.startTime}-${last.endTime}`;
}

function netPaid(booking: ReportBookingRow): number {
  return booking.transactions
    .filter((transaction) => transaction.status !== "void")
    .filter(
      (transaction) =>
        transaction.type === "payment" || transaction.type === "down-payment",
    )
    .reduce((sum, transaction) => sum + transaction.amount, 0);
}

export function buildSummary(
  bookings: ReportBookingRow[],
  transactions: Array<{ amount: number; createdAt: Date }>,
  timezone: string,
  start: string,
  end: string,
  units: ReportUnitRow[],
  operatingHours: VenueOperatingHour[],
): ReportSummary {
  // Booking batal tidak pernah jadi: nilai dan jumlahnya tidak dihitung.
  const activeBookings = bookings.filter((b) => b.status !== "cancelled");
  const bookingValue = activeBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const paymentsInRange = transactions.filter(
    (t) =>
      toTzDate(t.createdAt, timezone) >= start &&
      toTzDate(t.createdAt, timezone) <= end,
  );
  const netPayments = paymentsInRange.reduce(
    (sum, t) => sum + t.amount,
    0,
  );
  const unitIds = new Set(units.map((u) => u.id));

  // Sisa tagihan no-show/cancelled dihapus (DP hangus), bukan piutang.
  const outstandingBookings = bookings.filter((b) => {
    const paid = netPaid(b);
    const outstanding = b.totalPrice - paid;
    return (
      outstanding > 0 &&
      unitIds.has(b.fieldUnitId) &&
      b.status !== "cancelled" &&
      b.status !== "no-show"
    );
  });
  const outstanding = outstandingBookings.reduce(
    (sum, b) => sum + (b.totalPrice - netPaid(b)),
    0,
  );

  const rows = buildFieldRows(bookings, units, operatingHours, start, end);
  const avg =
    rows.length === 0
      ? 0
      : rows.reduce((sum, row) => sum + row.occupancy, 0) / rows.length;

  return {
    bookingValue,
    bookingCount: activeBookings.length,
    netPayments,
    paymentCount: paymentsInRange.length,
    outstanding: outstanding > 0 ? outstanding : 0,
    outstandingCount: outstandingBookings.length,
    avgOccupancy: Math.round(avg * 10) / 10,
  };
}

export function buildTrend(
  start: string,
  end: string,
  bookings: ReportBookingRow[],
  transactions: Array<{ amount: number; createdAt: Date }>,
  timezone: string,
): ReportResponse["trend"] {
  const bookingByDate = new Map<string, number>();
  for (const booking of bookings) {
    if (booking.status === "cancelled") continue;
    bookingByDate.set(
      booking.date,
      (bookingByDate.get(booking.date) ?? 0) + booking.totalPrice,
    );
  }
  const paymentByDate = new Map<string, number>();
  for (const transaction of transactions) {
    const date = toTzDate(transaction.createdAt, timezone);
    paymentByDate.set(
      date,
      (paymentByDate.get(date) ?? 0) + transaction.amount,
    );
  }
  return eachDate(start, end).map((date) => ({
    date,
    bookingValue: bookingByDate.get(date) ?? 0,
    netPayment: paymentByDate.get(date) ?? 0,
  }));
}

export function buildFieldRows(
  bookings: ReportBookingRow[],
  units: ReportUnitRow[],
  operatingHours: VenueOperatingHour[],
  start: string,
  end: string,
): ReportFieldRow[] {
  const dates = eachDate(start, end);
  // Kapasitas menit akumulasi per tanggal, sesuai jam operasional hari tersebut.
  const totalCapacityMinutes = dates.reduce((sum, date) => {
    const weekday = getIsoWeekday(date);
    const today = operatingHours.find((hour) => hour.day === weekday);
    if (!today || !today.isOpen) return sum;
    return (
      sum +
        (parseTimeToMinutes(today.closeTime) -
          parseTimeToMinutes(today.openTime))
    );
  }, 0);

  const bookedMinutesByUnit = new Map<string, number>();
  const bookingsByUnit = new Map<string, number>();
  const sessionsByUnit = new Map<string, number>();
  for (const booking of bookings) {
    if (booking.status === "cancelled") continue;
    bookingsByUnit.set(
      booking.fieldUnitId,
      (bookingsByUnit.get(booking.fieldUnitId) ?? 0) + 1,
    );
    for (const session of booking.sessions) {
      const duration =
        parseTimeToMinutes(session.endTime) -
        parseTimeToMinutes(session.startTime);
      if (duration <= 0) continue;
      bookedMinutesByUnit.set(
        session.fieldUnitId,
        (bookedMinutesByUnit.get(session.fieldUnitId) ?? 0) + duration,
      );
      sessionsByUnit.set(
        session.fieldUnitId,
        (sessionsByUnit.get(session.fieldUnitId) ?? 0) + 1,
      );
    }
  }

  return units.map((unit) => {
    const booked = bookedMinutesByUnit.get(unit.id) ?? 0;
    const occupancy =
      totalCapacityMinutes > 0
        ? Math.min(100, (booked / totalCapacityMinutes) * 100)
        : 0;
    return {
      unitId: unit.id,
      unitName: unit.name,
      typeName: unit.fieldType.name,
      bookings: bookingsByUnit.get(unit.id) ?? 0,
      sessions: sessionsByUnit.get(unit.id) ?? 0,
      occupancy: Math.round(occupancy * 10) / 10,
      revenue: bookings
        .filter(
          (booking) =>
            booking.fieldUnitId === unit.id &&
            booking.status !== "cancelled",
        )
        .reduce((sum, booking) => sum + booking.totalPrice, 0),
    };
  });
}

export function buildOutstandingRows(bookings: ReportBookingRow[]) {
  // Sisa tagihan no-show/cancelled dihapus (DP hangus), bukan piutang.
  return bookings
    .filter(
      (booking) =>
        booking.status !== "cancelled" && booking.status !== "no-show",
    )
    .map((booking) => {
      const paid = netPaid(booking);
      return {
        id: booking.id,
        code: booking.code,
        customerName: booking.customer.name,
        date: booking.date,
        time: timeLabel(booking.sessions),
        outstanding: Math.max(0, booking.totalPrice - paid),
      };
    })
    .filter((row) => row.outstanding > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
}
