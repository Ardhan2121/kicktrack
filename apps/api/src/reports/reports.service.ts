import { Injectable } from "@nestjs/common";
import type { CustomerSegment } from "@repo/contracts/enums/customer-segment";
import { classifyCustomerSegment } from "@repo/contracts/enums/customer-segment";
import type {
  ReportFieldRow,
  ReportQuery,
  ReportResponse,
  ReportSegmentEntry,
  ReportSummary,
} from "@repo/contracts/reports";
import { venueOperatingHourSchema } from "@repo/contracts/venue/response";
import type { VenueOperatingHour } from "@repo/contracts/venue/response";

import { PrismaService } from "../prisma/prisma.service.js";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const TOP_CUSTOMERS_COUNT = 3;

interface ReportBookingRow {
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

interface ReportUnitRow {
  id: string;
  name: string;
  isActive: boolean;
  fieldType: { name: string };
}

interface ReportCustomerRow {
  id: string;
  name: string;
  teamName: string;
  createdAt: Date;
  bookings: Array<{
    id: string;
    date: string;
    status: string;
    fieldUnit: { name: string };
  }>;
}

/**
 * Ambil tanggal (YYYY-MM-DD) sesuai zona waktu venue:
 * transformasi `Date` (UTC) → tanggal lokal venue.
 */
function toTzDate(value: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(value);
}

function parseMinutes(time: string): number {
  const [hours = "0", minutes = "0"] = time.split(":");
  return Number(hours) * 60 + Number(minutes);
}

function weekdayOf(date: string): number {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day === 0 ? 7 : day;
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

function modeValue(values: string[]): string | null {
  const counts = new Map<string, number>();
  let best: string | null = null;
  let bestCount = 0;
  for (const value of values) {
    const next = (counts.get(value) ?? 0) + 1;
    counts.set(value, next);
    if (next > bestCount) {
      best = value;
      bestCount = next;
    }
  }
  return best;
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

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async get(query: ReportQuery): Promise<ReportResponse> {
    const { start, end } = query;

    const settings = await this.prisma.venueSettings.findFirst({
      orderBy: { updatedAt: "desc" },
    });
    const timezone = settings?.timezone ?? "Asia/Jakarta";
    const venuesHours = this.parseOperatingHours(settings?.operatingHours);

    const bookings = (await this.prisma.booking.findMany({
      where: { date: { gte: start, lte: end } },
      include: {
        fieldUnit: { select: { name: true } },
        customer: { select: { name: true } },
        sessions: {
          select: {
            fieldUnitId: true,
            date: true,
            startTime: true,
            endTime: true,
          },
        },
        transactions: {
          select: { status: true, type: true, amount: true },
        },
      },
    })) as ReportBookingRow[];

    const rangeStartDate = new Date(`${start}T00:00:00.000Z`);
    const rangeEndDate = new Date(`${end}T23:59:59.999Z`);
    // Transaksi dibawa luas ±1 hari supaya tanggal kartu venue (UTC±14) tetap
    // tertangkap, lalu difilter per tanggal asli Zona Waktu venue.
    const transactions = await this.prisma.transaction.findMany({
      where: {
        status: "verified",
        type: { in: ["payment", "down-payment"] },
        createdAt: {
          gte: new Date(rangeStartDate.getTime() - 24 * 60 * 60 * 1000),
          lte: new Date(rangeEndDate.getTime() + 24 * 60 * 60 * 1000),
        },
      },
      select: { amount: true, createdAt: true },
    });

    const units = (await this.prisma.fieldUnit.findMany({
      where: { isActive: true },
      include: { fieldType: { select: { name: true } } },
      orderBy: { name: "asc" },
    })) as ReportUnitRow[];

    const customers = (await this.prisma.customer.findMany({
      include: {
        bookings: {
          where: { status: "completed", date: { lte: end } },
          select: {
            id: true,
            date: true,
            status: true,
            fieldUnit: { select: { name: true } },
          },
        },
      },
      orderBy: { name: "asc" },
    })) as ReportCustomerRow[];

    const summary = this.buildSummary(bookings, transactions, timezone, start, end, units, venuesHours);
    const trend = this.buildTrend(start, end, bookings, transactions, timezone);
    const fieldRows = this.buildFieldRows(bookings, units, venuesHours, start, end);
    const segmentEntries = this.buildSegments(
      customers,
      rangeEndDate,
    );
    const topCustomers = this.buildTopCustomers(
      customers,
      start,
      rangeEndDate,
    );
    const repeatCustomers = customers.filter((customer) => {
      const completed = customer.bookings.filter((booking) => {
        const date = booking.date;
        return date >= start && date <= end;
      });
      return completed.length >= 2;
    }).length;
    const outstandingRows = this.buildOutstandingRows(bookings);

    return {
      range: { start, end },
      summary: summary,
      trend,
      fieldRows,
      segments: segmentEntries,
      customerTotal: customers.length,
      repeatCustomers,
      topCustomers,
      outstandingRows,
    };
  }

  private parseOperatingHours(raw: unknown): VenueOperatingHour[] {
    const parsed = zSafeArray(raw);
    return parsed;
  }

  private buildSummary(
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

    const rows = this.buildFieldRows(bookings, units, operatingHours, start, end);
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

  private buildTrend(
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

  private buildFieldRows(
    bookings: ReportBookingRow[],
    units: ReportUnitRow[],
    operatingHours: VenueOperatingHour[],
    start: string,
    end: string,
  ): ReportFieldRow[] {
    const dates = eachDate(start, end);
    // Kapasitas menit akumulasi per tanggal, sesuai jam operasional hari tersebut.
    const totalCapacityMinutes = dates.reduce((sum, date) => {
      const weekday = weekdayOf(date);
      const today = operatingHours.find((hour) => hour.day === weekday);
      if (!today || !today.isOpen) return sum;
      return (
        sum + (parseMinutes(today.closeTime) - parseMinutes(today.openTime))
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
        const duration = parseMinutes(session.endTime) - parseMinutes(session.startTime);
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

  private buildSegments(
    customers: ReportCustomerRow[],
    rangeEnd: Date,
  ): ReportSegmentEntry[] {
    const entries: ReportSegmentEntry[] = [];
    for (const segment of ["new", "active", "loyal", "passive"] as const) {
      const count = customers.filter(
        (customer) =>
          classifyCustomerSegment(
            {
              completedCount: customer.bookings.length,
              recentCompletedCount: customer.bookings.filter(
                (booking) =>
                  new Date(`${booking.date}T00:00:00Z`).getTime() >
                  rangeEnd.getTime() - THIRTY_DAYS_MS,
              ).length,
              registeredAt: customer.createdAt,
            },
            rangeEnd,
          ) === segment,
      ).length;
      entries.push({ segment: segment as CustomerSegment, count });
    }
    return entries;
  }

  private buildTopCustomers(
    customers: ReportCustomerRow[],
    start: string,
    rangeEnd: Date,
  ) {
    const segmentOf = (customer: ReportCustomerRow): CustomerSegment =>
      classifyCustomerSegment(
        {
          completedCount: customer.bookings.length,
          recentCompletedCount: customer.bookings.filter(
            (booking) =>
              new Date(`${booking.date}T00:00:00Z`).getTime() >
              rangeEnd.getTime() - THIRTY_DAYS_MS,
          ).length,
          registeredAt: customer.createdAt,
        },
        rangeEnd,
      );
    return customers
      .map((customer) => {
        const completed = customer.bookings.filter(
          (booking) => booking.date >= start,
        );
        return {
          id: customer.id,
          name: customer.name,
          teamName: customer.teamName,
          completedCount: completed.length,
          favoriteUnit: modeValue(completed.map((b) => b.fieldUnit.name)),
          segment: segmentOf(customer),
        };
      })
      .filter((entry) => entry.completedCount > 0)
      .sort((a, b) => b.completedCount - a.completedCount)
      .slice(0, TOP_CUSTOMERS_COUNT)
      .map((entry) => ({
        ...entry,
        favoriteUnit: entry.favoriteUnit ?? null,
      }));
  }

  private buildOutstandingRows(bookings: ReportBookingRow[]) {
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
}

function zSafeArray(raw: unknown): VenueOperatingHour[] {
  const schema = venueOperatingHourSchema.array();
  const parsed = schema.safeParse(raw);
  return parsed.success ? parsed.data : [];
}
