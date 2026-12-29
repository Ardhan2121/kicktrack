import { describe, expect, it, vi } from "vitest";

import type { PrismaService } from "../prisma/prisma.service.js";
import { ReportsService } from "./reports.service.js";

function mockPrisma(overrides: {
  booking?: Record<string, unknown>;
  transaction?: Record<string, unknown>;
  fieldUnit?: Record<string, unknown>;
  customer?: Record<string, unknown>;
  venueSettings?: Record<string, unknown>;
} = {}) {
  return {
    booking: prerender({ findMany: vi.fn().mockResolvedValue([]) }, overrides.booking),
    transaction: prerender(
      { findMany: vi.fn().mockResolvedValue([]) },
      overrides.transaction,
    ),
    fieldUnit: prerender({ findMany: vi.fn().mockResolvedValue([]) }, overrides.fieldUnit),
    customer: prerender({ findMany: vi.fn().mockResolvedValue([]) }, overrides.customer),
    venueSettings: prerender(
      { findFirst: vi.fn().mockResolvedValue(null) },
      overrides.venueSettings,
    ),
  } as unknown as PrismaService & {
    booking: Record<string, ReturnType<typeof vi.fn>>;
    transaction: Record<string, ReturnType<typeof vi.fn>>;
    fieldUnit: Record<string, ReturnType<typeof vi.fn>>;
    customer: Record<string, ReturnType<typeof vi.fn>>;
    venueSettings: Record<string, ReturnType<typeof vi.fn>>;
  };
}

function prerender(
  base: Record<string, unknown>,
  overrides?: Record<string, unknown>,
) {
  return { ...base, ...(overrides ?? {}) };
}

const query = { start: "2026-09-01", end: "2026-09-30" };

const unitRow = {
  id: "u1",
  name: "A1",
  isActive: true,
  fieldType: { name: "Sintetis" },
};

const operating = [
  {
    day: 1,
    isOpen: true,
    openTime: "08:00",
    closeTime: "10:00",
  },
  ...Array.from({ length: 6 }, (_, index) => ({
    day: index + 2,
    isOpen: true,
    openTime: "08:00",
    closeTime: "10:00",
  })),
];

const venueSettings = {
  id: "s1",
  minDownPaymentPercent: 50,
  timezone: "Asia/Jakarta",
  operatingHours: operating,
  updatedAt: new Date(),
};

describe("ReportsService", () => {
  it("menghitung nilai booking dan tren per tanggal bermain", async () => {
    const prisma = mockPrisma({
      booking: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: "b1",
            code: "FUT-001",
            date: "2026-09-01",
            status: "completed",
            totalPrice: 100_000,
            fieldUnitId: "u1",
            fieldUnit: { name: "A1" },
            customer: { name: "Budi" },
            sessions: [{ fieldUnitId: "u1", date: "2026-09-01", startTime: "08:00", endTime: "09:00" }],
            transactions: [],
          },
          {
            id: "b2",
            code: "FUT-002",
            date: "2026-09-01",
            status: "booked",
            totalPrice: 250_000,
            fieldUnitId: "u1",
            fieldUnit: { name: "A1" },
            customer: { name: "Esti" },
            sessions: [{ fieldUnitId: "u1", date: "2026-09-01", startTime: "09:00", endTime: "10:00" }],
            transactions: [],
          },
        ]),
      },
      venueSettings: { findFirst: vi.fn().mockResolvedValue(venueSettings) },
      fieldUnit: { findMany: vi.fn().mockResolvedValue([unitRow]) },
      customer: { findMany: vi.fn().mockResolvedValue([]) },
    });
    const service = new ReportsService(prisma);

    const report = await service.get(query);

    expect(report.summary.bookingValue).toBe(350_000);
    expect(report.summary.bookingCount).toBe(2);
    const firstPoint = report.trend.find((point) => point.date === "2026-09-01");
    expect(firstPoint?.bookingValue).toBe(350_000);
    expect(report.trend).toHaveLength(30);
  });

  it("menghitung payment bersih per tanggal transaksi sesuai zona waktu venue", async () => {
    const prisma = mockPrisma({
      transaction: {
        // 1 Sep 2026 23:00 WIB = 1 Sep 16:00 UTC; void harus diabaikan.
        findMany: vi.fn().mockResolvedValue([
          { amount: 50_000, createdAt: new Date("2026-09-01T16:00:00.000Z") },
          { amount: 70_000, createdAt: new Date("2026-08-31T20:00:00.000Z") },
          { amount: 42_000, createdAt: new Date("2026-09-30T17:59:00.000Z") },
        ]),
      },
      venueSettings: { findFirst: vi.fn().mockResolvedValue(venueSettings) },
      fieldUnit: { findMany: vi.fn().mockResolvedValue([unitRow]) },
    });
    // Transaksi terakhir 30 Sep 17:59 UTC = 1 Okt WIB (di luar rentang),
    // satisfies window ±1 hari sehingga ikut ter-query tapi tidak masuk ringkasan.
    const service = new ReportsService(prisma);
    const report = await service.get(query);

    expect(report.summary.netPayments).toBe(50_000 + 70_000);
    expect(report.summary.paymentCount).toBe(2);
  });

  it("menandai booking bersisa tagihan di outstanding rows", async () => {
    const prisma = mockPrisma({
      booking: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: "b1",
            code: "FUT-001",
            date: "2026-09-02",
            status: "completed",
            totalPrice: 100_000,
            fieldUnitId: "u1",
            fieldUnit: { name: "A1" },
            customer: { name: "Budi" },
            sessions: [{ fieldUnitId: "u1", date: "2026-09-02", startTime: "08:00", endTime: "10:00" }],
            transactions: [
              { status: "verified", type: "payment", amount: 40_000 },
              { status: "void", type: "payment", amount: 100_000 },
            ],
          },
        ]),
      },
      venueSettings: { findFirst: vi.fn().mockResolvedValue(venueSettings) },
      fieldUnit: { findMany: vi.fn().mockResolvedValue([unitRow]) },
      customer: { findMany: vi.fn().mockResolvedValue([]) },
    });
    const service = new ReportsService(prisma);

    const report = await service.get(query);

    expect(report.summary.outstanding).toBe(60_000);
    expect(report.summary.outstandingCount).toBe(1);
    expect(report.outstandingRows).toEqual([
      expect.objectContaining({ code: "FUT-001", outstanding: 60_000, time: "08:00-10:00" }),
    ]);
  });

  it("mengklasifikasi segmen dan repeat customer dari booking selesai", async () => {
    const prisma = mockPrisma({
      customer: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: "c1",
            name: "Loyalis",
            teamName: "",
            createdAt: new Date("2025-06-01T00:00:00.000Z"),
            bookings: [
              { id: "b1", date: "2026-09-01", status: "completed", fieldUnit: { name: "A1" } },
              { id: "b2", date: "2026-09-10", status: "completed", fieldUnit: { name: "A1" } },
              { id: "b3", date: "2026-09-15", status: "completed", fieldUnit: { name: "A1" } },
              { id: "b4", date: "2026-09-20", status: "completed", fieldUnit: { name: "A1" } },
              { id: "b5", date: "2026-09-25", status: "completed", fieldUnit: { name: "A1" } },
            ],
          },
          {
            id: "c2",
            name: "Baru",
            teamName: "",
            createdAt: new Date("2026-08-30T00:00:00.000Z"),
            bookings: [
              { id: "b6", date: "2026-09-02", status: "completed", fieldUnit: { name: "A1" } },
            ],
          },
        ]),
      },
      venueSettings: { findFirst: vi.fn().mockResolvedValue(venueSettings) },
      fieldUnit: { findMany: vi.fn().mockResolvedValue([unitRow]) },
    });
    const service = new ReportsService(prisma);

    const report = await service.get(query);

    expect(report.customerTotal).toBe(2);
    expect(report.segments).toEqual([
      { segment: "new", count: 1 },
      { segment: "active", count: 0 },
      { segment: "loyal", count: 1 },
      { segment: "passive", count: 0 },
    ]);
    expect(report.repeatCustomers).toBe(1);
    expect(report.topCustomers).toEqual([
      expect.objectContaining({ id: "c1", completedCount: 5, segment: "loyal", favoriteUnit: "A1" }),
      expect.objectContaining({ id: "c2", completedCount: 1 }),
    ]);
  });

  it("booking cancelled tidak masuk nilai booking, dan sisa no-show/cancelled bukan piutang", async () => {
    const prisma = mockPrisma({
      booking: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: "b1",
            code: "FUT-001",
            date: "2026-09-02",
            status: "cancelled",
            totalPrice: 250_000,
            fieldUnitId: "u1",
            fieldUnit: { name: "A1" },
            customer: { name: "Budi" },
            sessions: [],
            transactions: [{ status: "verified", type: "payment", amount: 125_000 }],
          },
          {
            id: "b2",
            code: "FUT-002",
            date: "2026-09-02",
            status: "no-show",
            totalPrice: 200_000,
            fieldUnitId: "u1",
            fieldUnit: { name: "A1" },
            customer: { name: "Esti" },
            sessions: [],
            transactions: [{ status: "verified", type: "payment", amount: 100_000 }],
          },
          {
            id: "b3",
            code: "FUT-003",
            date: "2026-09-03",
            status: "booked",
            totalPrice: 100_000,
            fieldUnitId: "u1",
            fieldUnit: { name: "A1" },
            customer: { name: "Cica" },
            sessions: [{ fieldUnitId: "u1", date: "2026-09-03", startTime: "08:00", endTime: "09:00" }],
            transactions: [],
          },
        ]),
      },
      venueSettings: { findFirst: vi.fn().mockResolvedValue(venueSettings) },
      fieldUnit: { findMany: vi.fn().mockResolvedValue([unitRow]) },
      customer: { findMany: vi.fn().mockResolvedValue([]) },
    });
    const service = new ReportsService(prisma);

    const report = await service.get(query);

    // b1 (cancelled) tidak pernah jadi; b2 (no-show) tetap dihitung nilainya.
    expect(report.summary.bookingValue).toBe(300_000);
    expect(report.summary.bookingCount).toBe(2);
    // Sisa b1/b2 dihapus (DP hangus); piutang hanya dari b3.
    expect(report.summary.outstanding).toBe(100_000);
    expect(report.summary.outstandingCount).toBe(1);
    expect(report.outstandingRows).toEqual([
      expect.objectContaining({ code: "FUT-003", outstanding: 100_000 }),
    ]);
  });

  it("memvalidasi rentang: start di atas end ditolak kontrak", async () => {
    await expect(
      import("@repo/contracts/reports").then(({ reportQuerySchema }) =>
        reportQuerySchema.safeParse({ start: "2026-09-30", end: "2026-09-01" }),
      ),
    ).resolves.toMatchObject({ success: false });
  });
});
