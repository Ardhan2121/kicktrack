import { describe, expect, it, vi } from "vitest";

import type { PrismaService } from "../prisma/prisma.service.js";
import { DashboardService } from "./dashboard.service.js";

function mockPrisma(overrides: {
  bookingSession?: Record<string, unknown>;
  fieldUnit?: Record<string, unknown>;
  transaction?: Record<string, unknown>;
  venueSettings?: Record<string, unknown>;
} = {}) {
  return {
    bookingSession: prerender(
      { findMany: vi.fn().mockResolvedValue([]) },
      overrides.bookingSession,
    ),
    fieldUnit: prerender(
      { findMany: vi.fn().mockResolvedValue([]) },
      overrides.fieldUnit,
    ),
    transaction: prerender(
      { findMany: vi.fn().mockResolvedValue([]) },
      overrides.transaction,
    ),
    venueSettings: prerender(
      { findFirst: vi.fn().mockResolvedValue(null) },
      overrides.venueSettings,
    ),
  } as unknown as PrismaService & {
    bookingSession: Record<string, ReturnType<typeof vi.fn>>;
    fieldUnit: Record<string, ReturnType<typeof vi.fn>>;
    transaction: Record<string, ReturnType<typeof vi.fn>>;
    venueSettings: Record<string, ReturnType<typeof vi.fn>>;
  };
}

function prerender(
  base: Record<string, unknown>,
  overrides?: Record<string, unknown>,
) {
  return { ...base, ...overrides };
}

const unitRow = {
  id: "u1",
  name: "A1",
  isActive: true,
  fieldType: { name: "Sintetis" },
};

const operating = Array.from({ length: 7 }, (_, index) => ({
  day: index + 1,
  isOpen: true,
  openTime: "08:00",
  closeTime: "10:00",
}));

// "Sekarang" venue real: venueNowParts pakai jam sistem — test pukai tanggal
// eksplisit jadi logika gating jam "belum bermain" hanya aktif kalau date == today.
const venueSettings = {
  id: "s1",
  timezone: "Asia/Jakarta",
  operatingHours: operating,
  updatedAt: new Date(),
};

function session(overrides: Record<string, unknown> & { id?: string } = {}) {
  return {
    id: overrides.id ?? "s1",
    fieldUnitId: "u1",
    date: "2026-10-02",
    startTime: "08:00",
    endTime: "09:00",
    booking: {
      id: "b1",
      code: "BK-0210-01",
      status: "booked",
      totalPrice: 100_000,
      fieldUnit: { name: "A1" },
      customer: { name: "Garuda Muda" },
      transactions: [{ amount: 50_000, status: "verified" }],
    },
    ...overrides,
  };
}

describe("DashboardService", () => {
  it("mengelompokkan sesi berurut jadi entri timeline per booking", async () => {
    const prisma = mockPrisma({
      bookingSession: {
        findMany: vi.fn().mockResolvedValue([
          session({ id: "s1", startTime: "08:00", endTime: "09:00" }),
          session({
            id: "s2",
            startTime: "09:00",
            endTime: "10:00",
            booking: {
              id: "b2",
              code: "BK-0210-02",
              status: "completed",
              totalPrice: 50_000,
              fieldUnit: { name: "A1" },
              customer: { name: "Falcon FC" },
              transactions: [],
            },
          }),
        ]),
      },
      fieldUnit: { findMany: vi.fn().mockResolvedValue([unitRow]) },
      venueSettings: { findFirst: vi.fn().mockResolvedValue(venueSettings) },
    });

    const data = await new DashboardService(prisma).get({ date: "2026-10-02" });

    expect(data.timeline.entries).toHaveLength(2);
    expect(data.timeline.entries[0]).toMatchObject({
      id: "b1",
      start: "08:00",
      end: "09:00",
      customer: "Garuda Muda",
    });
    expect(data.summary.bookingCount).toBe(2);
    // kapasitas = (10:00 - 08:00) × 1 unit = 120 menit, terisi 2 sesi = 120 menit
    expect(data.summary.occupancy).toBe(100);
  });

  it("menghitung payment dan outstanding sesuai tanggal venue", async () => {
    const prisma = mockPrisma({
      bookingSession: {
        findMany: vi.fn().mockResolvedValue([
          session({
            date: "2026-10-02",
            booking: {
              id: "b1",
              code: "BK-0210-01",
              status: "booked",
              totalPrice: 100_000,
              fieldUnit: { name: "A1" },
              customer: { name: "Garuda Muda" },
              transactions: [{ amount: 30_000, status: "verified" }],
            },
          }),
        ]),
      },
      fieldUnit: { findMany: vi.fn().mockResolvedValue([unitRow]) },
      // transaksi bertanggal 1 Okt UTC tapi masuk rentang ±1 hari
      transaction: {
        findMany: vi.fn().mockResolvedValue([
          { amount: 70_000, createdAt: new Date("2026-10-01T18:00:00.000Z") },
          { amount: 999_000, createdAt: new Date("2026-09-30T00:00:00.000Z") },
        ]),
      },
      venueSettings: { findFirst: vi.fn().mockResolvedValue(venueSettings) },
    });

    const data = await new DashboardService(prisma).get({ date: "2026-10-02" });

    // 1 Okt 18.00 UTC = 2 Okt 01.00 WIB → ikut hari booking
    expect(data.summary.netPayments).toBe(70_000);
    expect(data.summary.outstanding).toBe(70_000);
    expect(data.pendingPayments).toHaveLength(1);
    expect(data.pendingPayments[0]).toMatchObject({
      code: "BK-0210-01",
      outstanding: 70_000,
    });
  });

  it("sesi no-show/cancelled tidak dihitung okupansi", async () => {
    const prisma = mockPrisma({
      bookingSession: {
        findMany: vi.fn().mockResolvedValue([
          session({ id: "s1", startTime: "08:00", endTime: "09:00" }),
          session({
            id: "s2",
            startTime: "09:00",
            endTime: "10:00",
            booking: {
              id: "b2",
              code: "BK-0210-02",
              status: "no-show",
              totalPrice: 50_000,
              fieldUnit: { name: "A1" },
              customer: { name: "Falcon FC" },
              transactions: [],
            },
          }),
        ]),
      },
      fieldUnit: { findMany: vi.fn().mockResolvedValue([unitRow]) },
      venueSettings: { findFirst: vi.fn().mockResolvedValue(venueSettings) },
    });

    const data = await new DashboardService(prisma).get({ date: "2026-10-02" });

    // Hanya s1 (60 menit) dari kapasitas 120 menit.
    expect(data.summary.occupancy).toBe(50);
  });

  it("membalikkan timeline jadi kosong saat venue tutup dan tanpa session", async () => {
    const prisma = mockPrisma({
      venueSettings: {
        findFirst: vi.fn().mockResolvedValue({
          ...venueSettings,
          operatingHours: operating.map((hour) => ({ ...hour, isOpen: false })),
        }),
      },
    });

    const data = await new DashboardService(prisma).get({});

    expect(data.timeline.openTime).toBeNull();
    expect(data.summary.occupancy).toBe(0);
    expect(data.summary.bookingCount).toBe(0);
    expect(data.nextUp).toBeNull();
  });
});
