import type { DashboardTimelineEntry } from "@repo/contracts/dashboard";

export interface DashboardSessionRow {
  id: string;
  fieldUnitId: string;
  date: string;
  startTime: string;
  endTime: string;
  booking: {
    id: string;
    code: string;
    status: string;
    totalPrice: number;
    fieldUnit: { name: string };
    customer: { name: string };
    transactions: Array<{ amount: number; status: string }>;
  };
}

export interface DashboardUnitRow {
  id: string;
  name: string;
  fieldType: { name: string };
}

export interface DashboardTransactionRow {
  amount: number;
  createdAt: Date;
}

export interface BookingSpan {
  start: string;
  end: string;
}

export function buildSpans(
  sessions: DashboardSessionRow[],
): Map<string, BookingSpan & { booking: DashboardSessionRow["booking"] }> {
  const spans = new Map<
    string,
    BookingSpan & { booking: DashboardSessionRow["booking"] }
  >();
  for (const session of sessions) {
    const existing = spans.get(session.booking.id);
    const span: BookingSpan = existing
      ? {
          start:
            session.startTime < existing.start
              ? session.startTime
              : existing.start,
          end:
            session.endTime > existing.end ? session.endTime : existing.end,
        }
      : { start: session.startTime, end: session.endTime };
    spans.set(session.booking.id, { ...span, booking: session.booking });
  }
  return spans;
}

export function buildTimelineEntries(
  sessions: DashboardSessionRow[],
): DashboardTimelineEntry[] {
  const byBooking = new Map<string, DashboardSessionRow[]>();
  for (const session of sessions) {
    const rows = byBooking.get(session.booking.id) ?? [];
    rows.push(session);
    byBooking.set(session.booking.id, rows);
  }
  return [...byBooking.entries()].map(([id, rows]) => {
    const sorted = [...rows].sort((a, b) =>
      a.startTime.localeCompare(b.startTime),
    );
    const first = sorted[0] as DashboardSessionRow;
    const last = sorted[sorted.length - 1] as DashboardSessionRow;
    return {
      id,
      code: first.booking.code,
      unitId: first.fieldUnitId,
      start: first.startTime,
      end: last.endTime,
      customer: first.booking.customer.name,
      status: first.booking.status as DashboardTimelineEntry["status"],
    };
  });
}
