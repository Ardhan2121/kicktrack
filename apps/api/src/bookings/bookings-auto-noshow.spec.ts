import { describe, expect, it, vi } from "vitest";

import type { PrismaService } from "../prisma/prisma.service.js";
import { venueNowParts } from "./venue-clock.js";
import { BookingsAutoNoShowService } from "./bookings-auto-noshow.service.js";

const now = venueNowParts("Asia/Jakarta");
const yesterday = new Date(
  new Date(`${now.date}T00:00:00Z`).getTime() - 24 * 60 * 60 * 1000,
)
  .toISOString()
  .slice(0, 10);

function candidate(overrides: Record<string, unknown> = {}) {
  return {
    id: "b1",
    code: "BK-20261104-A1B2",
    status: "booked",
    date: yesterday,
    endTime: "17:00",
    totalPrice: 220000,
    transactions: [{ amount: 220000, status: "verified" }],
    ...overrides,
  };
}

function mockPrisma(candidates: Record<string, unknown>[]) {
  const tx = {
    booking: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    bookingSession: { deleteMany: vi.fn().mockResolvedValue({ count: 2 }) },
    activityLog: { create: vi.fn().mockResolvedValue({}) },
  };
  const findMany = vi.fn().mockResolvedValue(candidates);
  const prisma = {
    venueSettings: {
      findFirst: vi.fn().mockResolvedValue({ timezone: "Asia/Jakarta" }),
    },
    user: {
      findFirst: vi.fn().mockResolvedValue({ id: "u-owner", role: "owner" }),
    },
    booking: { findMany },
    $transaction: vi.fn(
      async (callback: (tx: unknown) => Promise<unknown>) => callback(tx),
    ),
  } as unknown as PrismaService & Record<string, ReturnType<typeof vi.fn>>;
  return { prisma, tx, findMany };
}

function activityOf(tx: {
  activityLog: { create: ReturnType<typeof vi.fn> };
}): { title: string; reason: string; actorName: string; description: string } {
  return tx.activityLog.create.mock.calls[0]?.[0]?.data;
}

describe("BookingsAutoNoShowService", () => {
  it("booking lunas kemarin masih booked jadi no-show: sesi dihapus, log AUTO_NO_SHOW", async () => {
    const { prisma, tx } = mockPrisma([candidate()]);
    const service = new BookingsAutoNoShowService(prisma);

    const noShows = await service.noShowExpiredBookings();

    expect(noShows).toBe(1);
    expect(tx.booking.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "b1", status: "booked" },
        data: { status: "no-show" },
      }),
    );
    expect(tx.bookingSession.deleteMany).toHaveBeenCalledWith({
      where: { bookingId: "b1" },
    });
    const activity = activityOf(tx);
    expect(activity?.title).toBe("Ditandai absen otomatis");
    expect(activity?.reason).toBe("AUTO_NO_SHOW");
    expect(activity?.actorName).toBe("Sistem");
    expect(activity?.description).toContain("DP hangus");
  });

  it("booking kemarin yang belum lunas tidak disentuh (ranah auto-release)", async () => {
    const { prisma, tx } = mockPrisma([
      candidate({ transactions: [{ amount: 110000, status: "verified" }] }),
    ]);
    const service = new BookingsAutoNoShowService(prisma);

    expect(await service.noShowExpiredBookings()).toBe(0);
    expect(tx.booking.updateMany).not.toHaveBeenCalled();
  });

  it("kandidat hanya tanggal sebelum hari ini: sesi hari ini tetap bisa dicek-in staf", async () => {
    const { prisma, findMany } = mockPrisma([candidate()]);
    const service = new BookingsAutoNoShowService(prisma);

    await service.noShowExpiredBookings();
    await service.completeExpiredCheckIns();

    expect(findMany).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        where: { status: "booked", date: { lt: now.date } },
      }),
    );
    expect(findMany).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        where: { status: "checked-in", date: { lt: now.date } },
      }),
    );
  });

  it("checked-in lunas kemarin jadi completed: sesi dipertahankan, log AUTO_COMPLETE", async () => {
    const { prisma, tx } = mockPrisma([
      candidate({ status: "checked-in", endTime: "21:00" }),
    ]);
    const service = new BookingsAutoNoShowService(prisma);

    const completed = await service.completeExpiredCheckIns();

    expect(completed).toBe(1);
    expect(tx.booking.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "b1", status: "checked-in" },
        data: { status: "completed" },
      }),
    );
    expect(tx.bookingSession.deleteMany).not.toHaveBeenCalled();
    const activity = activityOf(tx);
    expect(activity?.title).toBe("Diselesaikan otomatis");
    expect(activity?.reason).toBe("AUTO_COMPLETE");
    expect(activity?.actorName).toBe("Sistem");
  });

  it("checked-in kemarin dengan sisa tagihan tidak diselesaikan otomatis", async () => {
    const { prisma, tx } = mockPrisma([
      candidate({
        status: "checked-in",
        transactions: [{ amount: 110000, status: "verified" }],
      }),
    ]);
    const service = new BookingsAutoNoShowService(prisma);

    expect(await service.completeExpiredCheckIns()).toBe(0);
    expect(tx.booking.updateMany).not.toHaveBeenCalled();
  });

  it("tanpa owner aktif, tidak ada yang diubah", async () => {
    const prisma = mockPrisma([candidate()]).prisma;
    (
      prisma as unknown as { user: { findFirst: ReturnType<typeof vi.fn> } }
    ).user.findFirst.mockResolvedValue(null);
    const service = new BookingsAutoNoShowService(prisma);

    expect(await service.noShowExpiredBookings()).toBe(0);
    expect(await service.completeExpiredCheckIns()).toBe(0);
  });
});
