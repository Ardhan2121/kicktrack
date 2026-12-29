import { Injectable } from "@nestjs/common";
import type { ReportQuery, ReportResponse } from "@repo/contracts/reports";
import { venueOperatingHourSchema } from "@repo/contracts/venue/response";
import type { VenueOperatingHour } from "@repo/contracts/venue/response";

import { PrismaService } from "../prisma/prisma.service.js";
import {
  buildFieldRows,
  buildOutstandingRows,
  buildSummary,
  buildTrend,
  type ReportBookingRow,
  type ReportUnitRow,
} from "./reports-calculations.js";
import {
  buildSegments,
  buildTopCustomers,
  countRepeatCustomers,
  type ReportCustomerRow,
} from "./reports-segments.js";

function zSafeArray(raw: unknown): VenueOperatingHour[] {
  const schema = venueOperatingHourSchema.array();
  const parsed = schema.safeParse(raw);
  return parsed.success ? parsed.data : [];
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
    const venuesHours = zSafeArray(settings?.operatingHours);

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

    return {
      range: { start, end },
      summary: buildSummary(
        bookings,
        transactions,
        timezone,
        start,
        end,
        units,
        venuesHours,
      ),
      trend: buildTrend(start, end, bookings, transactions, timezone),
      fieldRows: buildFieldRows(bookings, units, venuesHours, start, end),
      segments: buildSegments(customers, rangeEndDate),
      customerTotal: customers.length,
      repeatCustomers: countRepeatCustomers(customers, start, end),
      topCustomers: buildTopCustomers(customers, start, rangeEndDate),
      outstandingRows: buildOutstandingRows(bookings),
    };
  }
}
