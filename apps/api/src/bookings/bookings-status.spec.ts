import { describe, expect, it, vi } from "vitest";

import type { PrismaService } from "../prisma/prisma.service.js";
import { venueNowParts } from "./venue-clock.js";
import { BookingsStatusService } from "./bookings-status.service.js";

// Jam venue dibekukan: 5 Nov 2026 14:30 — kasus waktu jadi deterministik.
vi.mock("./venue-clock.js", () => ({
  venueNowParts: () => ({ date: "2026-11-05", time: "14:30" }),
}));

const today = venueNowParts("Asia/Jakarta").date;

function bookingRow(overrides: Record<string, unknown> = {}) {
  return {
    id: "b1",
    code: "BK-20261105-A1B2",
    source: "whatsapp",
    date: today,
    startTime: "15:00",
    endTime: "17:00",
    status: "booked",
    totalPrice: 220000,
    minimumDownPaymentPercent: 50,
    minimumDownPayment: 110000,
    createdAt: new Date("2026-11-01T00:00:00Z"),
    customer: { id: "c1", name: "Budi", phone: "6281", teamName: "" },
    fieldType: { id: "t1", name: "Futsal" },
    fieldUnit: { id: "u1", name: "A1" },
    sessions: [
      { startTime: "15:00", endTime: "16:00", pricePerSession: 100000 },
      { startTime: "16:00", endTime: "17:00", pricePerSession: 120000 },
    ],
    transactions: [
      {
        amount: 110000,
        status: "verified",
        createdAt: new Date("2026-11-01T03:00:00Z"),
      },
    ],
    activities: [],
    createdBy: { name: "Kasir" },
    ...overrides,
  };
}

function mockPrisma(row: Record<string, unknown> | null) {
  const tx = {
    booking: {
      update: vi.fn(async ({ data }: { data: Record<string, unknown> }) => ({
        ...row,
        status: data.status,
        sessions: data.sessions ? [] : (row as { sessions: unknown[] }).sessions,
      })),
    },
    activityLog: { create: vi.fn().mockResolvedValue({}) },
  };
  const prisma = {
    booking: { findUnique: vi.fn().mockResolvedValue(row) },
    venueSettings: {
      findFirst: vi.fn().mockResolvedValue({ timezone: "Asia/Jakarta" }),
    },
    $transaction: vi.fn(
      async (callback: (tx: unknown) => Promise<unknown>) => callback(tx),
    ),
  } as unknown as PrismaService & Record<string, ReturnType<typeof vi.fn>>;
  return { prisma, tx };
}

function codeOf(error: unknown) {
  return (error as { getResponse(): { code?: string } }).getResponse().code;
}

const paidRow = (overrides: Record<string, unknown> = {}) =>
  bookingRow({
    transactions: [
      {
        amount: 220000,
        status: "verified",
        createdAt: new Date("2026-11-01T03:00:00Z"),
      },
    ],
    ...overrides,
  });

describe("BookingsStatusService", () => {
  it("booked → cancelled menghapus sesi dan mencatat DP terhangus", async () => {
    const { prisma, tx } = mockPrisma(bookingRow());
    const service = new BookingsStatusService(prisma);

    const result = await service.changeStatus(
      "b1",
      { status: "cancelled" },
      "u1",
      "Kasir",
    );

    expect(result.status).toBe("cancelled");
    // Sesi dilepas → mapper menyintesis span gabungan dari snapshot.
    expect(result.sessions).toEqual([
      { startTime: "15:00", endTime: "17:00", pricePerSession: 220000 },
    ]);
    expect(tx.booking.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: "cancelled",
          sessions: { deleteMany: {} },
        }),
      }),
    );
    const activity = tx.activityLog.create.mock.calls[0]?.[0]?.data as {
      description: string;
    };
    expect(activity?.description).toContain("DP terhangus");
  });

  it("booked → no-show juga melepas sesi", async () => {
    const { prisma, tx } = mockPrisma(bookingRow({ startTime: "14:00" }));
    const service = new BookingsStatusService(prisma);

    const result = await service.changeStatus(
      "b1",
      { status: "no-show" },
      "u1",
      "Kasir",
    );

    expect(result.status).toBe("no-show");
    expect(tx.booking.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ sessions: { deleteMany: {} } }),
      }),
    );
  });

  it("check-in lunas di tanggal booking tidak menyentuh sesi", async () => {
    const { prisma, tx } = mockPrisma(paidRow({ startTime: "14:00" }));
    const service = new BookingsStatusService(prisma);

    const result = await service.changeStatus(
      "b1",
      { status: "checked-in" },
      "u1",
      "Kasir",
    );

    expect(result.status).toBe("checked-in");
    expect(tx.booking.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { status: "checked-in" },
      }),
    );
  });

  it("check-in dengan sisa ditolak → OUTSTANDING_PAYMENT_REQUIRED", async () => {
    const { prisma, tx } = mockPrisma(bookingRow());
    const service = new BookingsStatusService(prisma);

    const error = await service
      .changeStatus("b1", { status: "checked-in" }, "u1", "Kasir")
      .catch((e) => e);

    expect(codeOf(error)).toBe("OUTSTANDING_PAYMENT_REQUIRED");
    expect(tx.booking.update).not.toHaveBeenCalled();
  });

  it("check-in di luar tanggal booking ditolak → BOOKING_NOT_TODAY", async () => {
    const { prisma, tx } = mockPrisma(paidRow({ date: "2000-01-01" }));
    const service = new BookingsStatusService(prisma);

    const error = await service
      .changeStatus("b1", { status: "checked-in" }, "u1", "Kasir")
      .catch((e) => e);

    expect(codeOf(error)).toBe("BOOKING_NOT_TODAY");
    expect(tx.booking.update).not.toHaveBeenCalled();
  });

  it("no-show di luar tanggal booking ditolak → BOOKING_NOT_TODAY", async () => {
    const { prisma, tx } = mockPrisma(bookingRow({ date: "2999-12-31" }));
    const service = new BookingsStatusService(prisma);

    const error = await service
      .changeStatus("b1", { status: "no-show" }, "u1", "Kasir")
      .catch((e) => e);

    expect(codeOf(error)).toBe("BOOKING_NOT_TODAY");
    expect(tx.booking.update).not.toHaveBeenCalled();
  });

  it("check-in sebelum sesi dimulai ditolak → SESSION_NOT_STARTED", async () => {
    const { prisma, tx } = mockPrisma(paidRow({ startTime: "15:00" }));
    const service = new BookingsStatusService(prisma);

    const error = await service
      .changeStatus("b1", { status: "checked-in" }, "u1", "Kasir")
      .catch((e) => e);

    expect(codeOf(error)).toBe("SESSION_NOT_STARTED");
    expect(tx.booking.update).not.toHaveBeenCalled();
  });

  it("check-in tepat jam sesi dibuka", async () => {
    const { prisma } = mockPrisma(paidRow({ startTime: "14:30" }));
    const service = new BookingsStatusService(prisma);

    const result = await service.changeStatus(
      "b1",
      { status: "checked-in" },
      "u1",
      "Kasir",
    );

    expect(result.status).toBe("checked-in");
  });

  it("no-show sebelum sesi dimulai ditolak → SESSION_NOT_STARTED", async () => {
    const { prisma, tx } = mockPrisma(bookingRow({ startTime: "15:00" }));
    const service = new BookingsStatusService(prisma);

    const error = await service
      .changeStatus("b1", { status: "no-show" }, "u1", "Kasir")
      .catch((e) => e);

    expect(codeOf(error)).toBe("SESSION_NOT_STARTED");
    expect(tx.booking.update).not.toHaveBeenCalled();
  });

  it("booking lama tanpa snapshot memakai jam sesi pertama", async () => {
    const { prisma } = mockPrisma(
      paidRow({
        startTime: null,
        endTime: null,
        sessions: [
          { startTime: "14:00", endTime: "15:00", pricePerSession: 220000 },
        ],
      }),
    );
    const service = new BookingsStatusService(prisma);

    const result = await service.changeStatus(
      "b1",
      { status: "checked-in" },
      "u1",
      "Kasir",
    );

    expect(result.status).toBe("checked-in");
  });

  it("cancel boleh di masa depan (tidak kena gerbang tanggal)", async () => {
    const { prisma } = mockPrisma(bookingRow({ date: "2999-12-31" }));
    const service = new BookingsStatusService(prisma);

    const result = await service.changeStatus(
      "b1",
      { status: "cancelled" },
      "u1",
      "Kasir",
    );

    expect(result.status).toBe("cancelled");
  });

  it("transisi ilegal ditolak → INVALID_STATUS_TRANSITION", async () => {
    const { prisma, tx } = mockPrisma(bookingRow({ status: "completed" }));
    const service = new BookingsStatusService(prisma);

    const error = await service
      .changeStatus("b1", { status: "cancelled" }, "u1", "Kasir")
      .catch((e) => e);

    expect(codeOf(error)).toBe("INVALID_STATUS_TRANSITION");
    expect(tx.booking.update).not.toHaveBeenCalled();
  });

  it("booking tidak ditemukan → BOOKING_NOT_FOUND", async () => {
    const { prisma } = mockPrisma(null);
    const service = new BookingsStatusService(prisma);

    const error = await service
      .changeStatus("hilang", { status: "cancelled" }, "u1", "Kasir")
      .catch((e) => e);

    expect(codeOf(error)).toBe("BOOKING_NOT_FOUND");
  });
});
