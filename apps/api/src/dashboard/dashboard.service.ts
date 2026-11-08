import { Injectable } from "@nestjs/common";
import type {
  DashboardPendingRow,
  DashboardQuery,
  DashboardResponse,
} from "@repo/contracts/dashboard";
import { venueOperatingHourSchema } from "@repo/contracts/venue/response";
import type { VenueOperatingHour } from "@repo/contracts/venue/response";

import { outstanding } from "../bookings/booking-money.js";
import { venueNowParts } from "../bookings/venue-clock.js";
import {
  getIsoWeekday,
  parseTimeToMinutes,
  toTzDate,
} from "../common/utils/time.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  buildSpans,
  buildTimelineEntries,
  type DashboardSessionRow,
  type DashboardTransactionRow,
  type DashboardUnitRow,
} from "./dashboard-calculations.js";

function zSafeArray(raw: unknown): VenueOperatingHour[] {
  const parsed = venueOperatingHourSchema.array().safeParse(raw);
  return parsed.success ? parsed.data : [];
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async get(query: DashboardQuery): Promise<DashboardResponse> {
    const settings = await this.prisma.venueSettings.findFirst({
      orderBy: { updatedAt: "desc" },
    });
    const timezone = settings?.timezone ?? "Asia/Jakarta";
    const operatingHours = zSafeArray(settings?.operatingHours);
    const now = venueNowParts(timezone);
    const date = query.date ?? now.date;

    const sessions = (await this.prisma.bookingSession.findMany({
      where: { date },
      include: {
        booking: {
          include: {
            fieldUnit: { select: { name: true } },
            customer: { select: { name: true } },
            transactions: { select: { amount: true, status: true } },
          },
        },
      },
      orderBy: [{ startTime: "asc" }],
    })) as DashboardSessionRow[];

    const units = (await this.prisma.fieldUnit.findMany({
      where: { isActive: true },
      include: { fieldType: { select: { name: true } } },
      orderBy: { name: "asc" },
    })) as DashboardUnitRow[];

    const dayStart = new Date(`${date}T00:00:00.000Z`);
    const dayEnd = new Date(`${date}T23:59:59.999Z`);
    const transactions = (await this.prisma.transaction.findMany({
      where: {
        status: "verified",
        type: { in: ["payment", "down-payment"] },
        createdAt: {
          gte: new Date(dayStart.getTime() - 24 * 60 * 60 * 1000),
          lte: new Date(dayEnd.getTime() + 24 * 60 * 60 * 1000),
        },
      },
      select: { amount: true, createdAt: true },
    })) as DashboardTransactionRow[];

    const operatingHour = operatingHours.find(
      (hour) => hour.day === getIsoWeekday(date),
    );
    const isOpen = Boolean(operatingHour?.isOpen);

    const spans = buildSpans(sessions);
    const bookedMinutes = sessions
      .filter(
        (session) =>
          session.booking.status !== "no-show" &&
          session.booking.status !== "cancelled",
      )
      .reduce(
        (sum, session) =>
          sum +
          Math.max(
            0,
            parseTimeToMinutes(session.endTime) -
              parseTimeToMinutes(session.startTime),
          ),
        0,
      );
    const capacityMinutes =
      isOpen && operatingHour
        ? Math.max(
            0,
            parseTimeToMinutes(operatingHour.closeTime) -
              parseTimeToMinutes(operatingHour.openTime),
          ) * units.length
        : 0;

    const bookingsToday = [...spans.entries()].map(([, span]) => ({
      span,
      booking: span.booking,
    }));
    const isToday = date === now.date;
    const upcoming = bookingsToday
      .map(({ booking, span }) => ({ booking, start: span.start }))
      .filter(
        (row) =>
          row.booking.status === "booked" &&
          (!isToday || row.start >= now.time),
      )
      .sort((a, b) => a.start.localeCompare(b.start));

    const pendingRows: DashboardPendingRow[] = bookingsToday
      .map(({ booking, span }) => {
        const unpaid = outstanding(booking.totalPrice, booking.transactions);
        return unpaid > 0
          ? {
              id: booking.id,
              code: booking.code,
              customer: booking.customer.name,
              start: span.start,
              unitName: booking.fieldUnit.name,
              outstanding: unpaid,
            }
          : null;
      })
      .filter((row): row is DashboardPendingRow => row !== null)
      .sort((a, b) => a.start.localeCompare(b.start));

    const nextUp = upcoming[0]?.booking;

    return {
      date,
      summary: {
        bookingCount: spans.size,
        upcomingCount: upcoming.length,
        netPayments: transactions
          .filter(
            (transaction) =>
              toTzDate(transaction.createdAt, timezone) === date,
          )
          .reduce((sum, transaction) => sum + transaction.amount, 0),
        occupancy:
          capacityMinutes > 0
            ? Math.round((bookedMinutes / capacityMinutes) * 1000) / 10
            : 0,
        outstanding: pendingRows.reduce(
          (sum, row) => sum + row.outstanding,
          0,
        ),
        outstandingCount: pendingRows.length,
      },
      timeline: {
        openTime: isOpen && operatingHour ? operatingHour.openTime : null,
        closeTime: isOpen && operatingHour ? operatingHour.closeTime : null,
        units: units.map((unit) => ({
          id: unit.id,
          name: unit.name,
          typeName: unit.fieldType.name,
        })),
        entries: buildTimelineEntries(sessions),
      },
      pendingPayments: pendingRows,
      nextUp: nextUp
        ? {
            id: nextUp.id,
            code: nextUp.code,
            customer: nextUp.customer.name,
            start: spans.get(nextUp.id)?.start ?? "00:00",
            end: spans.get(nextUp.id)?.end ?? "00:00",
            unitName: nextUp.fieldUnit.name,
            outstanding: outstanding(
              nextUp.totalPrice,
              nextUp.transactions,
            ),
          }
        : null,
    };
  }
}
