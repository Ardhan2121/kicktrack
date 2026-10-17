import type { Customer, CustomerBooking } from "@repo/contracts/customers";

import { getIsoWeekday } from "@/features/schedule/lib/schedule";

function digitsOnly(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function toLocalPhone(phone: string): string {
  const d = digitsOnly(phone);
  const local = d.startsWith("62") ? `0${d.slice(2)}` : d;
  if (local.length <= 4) return local;
  if (local.length <= 8) return `${local.slice(0, 4)} ${local.slice(4)}`;
  return `${local.slice(0, 4)} ${local.slice(4, 8)} ${local.slice(8)}`.trim();
}

export function toWaLink(phone: string): string {
  const d = digitsOnly(phone);
  const wa = d.startsWith("0") ? `62${d.slice(1)}` : d;
  return `https://wa.me/${wa}`;
}

export function daysSince(
  dateIso: string | null,
  now = new Date(),
): number | null {
  if (!dateIso) return null;
  const then = new Date(dateIso).getTime();
  if (Number.isNaN(then)) return null;
  return Math.max(0, Math.floor((now.getTime() - then) / 86_400_000));
}

export function daysSinceLabel(dateIso: string | null): string {
  const d = daysSince(dateIso);
  if (d === null) return "Belum ada";
  if (d === 0) return "Hari ini";
  if (d === 1) return "1 hari lalu";
  return `${d} hari lalu`;
}

export interface CustomerKpis {
  avgPerBooking: number | null;
  outstandingActive: number;
  noShowRatio: number;
  totalBookings: number;
}

export function deriveKpis(customer: Customer): CustomerKpis {
  const totalBookings = customer.bookings.length;
  const avgPerBooking =
    customer.statistics.completedBookings > 0
      ? customer.statistics.netPayments / customer.statistics.completedBookings
      : null;
  const outstandingActive = customer.bookings
    .filter((b) => b.status === "booked" || b.status === "checked-in")
    .reduce((sum, b) => sum + b.outstanding, 0);
  const noShowRatio =
    totalBookings > 0 ? customer.statistics.noShows / totalBookings : 0;
  return { avgPerBooking, outstandingActive, noShowRatio, totalBookings };
}

function bookingStartHour(time: string): number | null {
  const m = time.match(/(\d{1,2})[.:]/);
  if (!m) return null;
  const h = Number(m[1]);
  return Number.isFinite(h) ? h : null;
}

export interface HeatCell {
  count: number;
  topUnit: string;
}

export function buildHeatmap(bookings: CustomerBooking[]): {
  matrix: Map<string, HeatCell>;
  max: number;
} {
  const matrix = new Map<string, HeatCell>();
  const unitCount = new Map<string, Map<string, number>>();
  let max = 0;
  for (const b of bookings) {
    const h = bookingStartHour(b.time);
    if (h === null) continue;
    const wd = getIsoWeekday(b.date);
    const key = `${wd}:${h}`;
    const prev = matrix.get(key) ?? { count: 0, topUnit: b.field };
    const next = { count: prev.count + 1, topUnit: prev.topUnit };
    const perUnit = unitCount.get(key) ?? new Map<string, number>();
    perUnit.set(b.field, (perUnit.get(b.field) ?? 0) + 1);
    unitCount.set(key, perUnit);
    let top = prev.topUnit;
    let topN = -1;
    perUnit.forEach((n, unit) => {
      if (n > topN) {
        topN = n;
        top = unit;
      }
    });
    next.topUnit = top;
    matrix.set(key, next);
    if (next.count > max) max = next.count;
  }
  return { matrix, max };
}

export type DayStatus = "empty" | "completed" | "noshow" | "upcoming";

export function dayStatus(
  bookingsOnDay: CustomerBooking[],
  todayStr: string,
): DayStatus {
  if (bookingsOnDay.length === 0) return "empty";
  if (bookingsOnDay.some((b) => b.status === "no-show")) return "noshow";
  if (
    bookingsOnDay.some(
      (b) =>
        (b.status === "booked" || b.status === "checked-in") &&
        b.date >= todayStr,
    )
  )
    return "upcoming";
  if (bookingsOnDay.some((b) => b.status === "completed")) return "completed";
  return "upcoming";
}

export type TimelineItem =
  | {
      kind: "registered";
      at: string;
      title: string;
      description: string;
    }
  | {
      kind: "booking";
      at: string;
      booking: CustomerBooking;
    }
  | {
      kind: "payment";
      at: string;
      id: string;
      receiptNumber: string;
      bookingCode: string;
      amount: number;
      status: "verified" | "void";
    };

export function buildTimeline(customer: Customer): TimelineItem[] {
  const items: TimelineItem[] = [
    {
      kind: "registered",
      at: customer.registeredAt,
      title: "Pelanggan terdaftar",
      description: customer.teamName || "Tanpa nama tim",
    },
  ];
  for (const b of customer.bookings) {
    items.push({
      kind: "booking",
      at: b.date,
      booking: b,
    });
  }
  for (const t of customer.transactions) {
    items.push({
      kind: "payment",
      at: t.createdAt,
      id: t.id,
      receiptNumber: t.receiptNumber,
      bookingCode: t.bookingCode,
      amount: t.amount,
      status: t.status,
    });
  }
  items.sort((a, b) => +new Date(b.at) - +new Date(a.at));
  return items;
}

export function monthRange(
  monthsBack: number,
  today: string,
): { y: number; m: number }[] {
  const [year = 0, month = 1] = today.split("-").map(Number);
  const baseIndex = year * 12 + (month - 1);
  const out: { y: number; m: number }[] = [];
  for (let i = monthsBack - 1; i >= 0; i--) {
    const index = baseIndex - i;
    out.push({ y: Math.floor(index / 12), m: index % 12 });
  }
  return out;
}

export function daysInMonth(y: number, m: number): string[] {
  const count = new Date(y, m + 1, 0).getDate();
  return Array.from({ length: count }, (_, i) => {
    const dd = String(i + 1).padStart(2, "0");
    const mm = String(m + 1).padStart(2, "0");
    return `${y}-${mm}-${dd}`;
  });
}
