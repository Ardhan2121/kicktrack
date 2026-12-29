import type { CustomerSegment } from "@repo/contracts/enums/customer-segment";
import { classifyCustomerSegment } from "@repo/contracts/enums/customer-segment";
import type { ReportResponse, ReportSegmentEntry } from "@repo/contracts/reports";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const TOP_CUSTOMERS_COUNT = 3;

export interface ReportCustomerRow {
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

function segmentOf(
  customer: ReportCustomerRow,
  rangeEnd: Date,
): CustomerSegment {
  return classifyCustomerSegment(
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
}

export function buildSegments(
  customers: ReportCustomerRow[],
  rangeEnd: Date,
): ReportSegmentEntry[] {
  const entries: ReportSegmentEntry[] = [];
  for (const segment of ["new", "active", "loyal", "passive"] as const) {
    const count = customers.filter(
      (customer) => segmentOf(customer, rangeEnd) === segment,
    ).length;
    entries.push({ segment: segment as CustomerSegment, count });
  }
  return entries;
}

export function buildTopCustomers(
  customers: ReportCustomerRow[],
  start: string,
  rangeEnd: Date,
): ReportResponse["topCustomers"] {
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
        segment: segmentOf(customer, rangeEnd),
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

export function countRepeatCustomers(
  customers: ReportCustomerRow[],
  start: string,
  end: string,
): number {
  return customers.filter((customer) => {
    const completed = customer.bookings.filter(
      (booking) => booking.date >= start && booking.date <= end,
    );
    return completed.length >= 2;
  }).length;
}
