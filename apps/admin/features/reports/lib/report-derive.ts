import type {
  ReportFieldRow,
  ReportSegmentEntry,
} from "@repo/contracts/reports";

import { CUSTOMER_SEGMENT_LABELS } from "@/lib/labels";
import { formatCurrency } from "@/lib/utils";

import type { CustomerSegment } from "@repo/contracts/enums/customer-segment";

const SEGMENT_FILL: Record<CustomerSegment, string> = {
  new: "var(--chart-1)",
  active: "var(--chart-2)",
  loyal: "var(--chart-4)",
  passive: "var(--chart-3)",
};

export interface SegmentSlice {
  key: CustomerSegment;
  name: string;
  count: number;
  share: string;
  fill: string;
}

export function toSegments(entries: ReportSegmentEntry[]): SegmentSlice[] {
  const total = entries.reduce((sum, entry) => sum + entry.count, 0);
  return entries.map((entry) => ({
    key: entry.segment,
    name: CUSTOMER_SEGMENT_LABELS[entry.segment],
    count: entry.count,
    share: total === 0 ? "0%" : `${Math.round((entry.count / total) * 100)}%`,
    fill: SEGMENT_FILL[entry.segment],
  }));
}

export interface FieldDisplayRow {
  unit: string;
  tipe: string;
  booking: number;
  sesi: string;
  ok: number;
  revenue: number;
  revenueLabel: string;
}

export function toFieldRows(rows: ReportFieldRow[]): FieldDisplayRow[] {
  return rows.map((row) => ({
    unit: row.unitName,
    tipe: row.typeName,
    booking: row.bookings,
    sesi: `${row.sessions} sesi`,
    ok: Math.round(row.occupancy),
    revenue: row.revenue,
    revenueLabel: formatCurrency(row.revenue),
  }));
}
