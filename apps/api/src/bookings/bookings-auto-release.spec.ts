import { describe, expect, it, vi } from "vitest";

import type { PrismaService } from "../prisma/prisma.service.js";
import { venueNowParts } from "./venue-clock.js";
import { BookingsAutoReleaseService } from "./bookings-auto-release.service.js";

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
    transactions: [{ amount: 110000, status: "verified" }],
    ...overrides,
  };
}

function mockPrisma(candidates: Record<string, unknown>[]) {
  const tx = {
    booking: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    bookingSession: { deleteMany: vi.fn().mockResolvedValue({ count: 2 }) },
    activityLog: { create: vi.fn().mockResolvedValue({}) },
  };
  const prisma = {
    venueSettings: {
      findFirst: vi.fn().mockResolvedValue({ timezone: "Asia/Jakarta" }),
    },
    user: {
      findFirst: vi.fn().mockResolvedValue({ id: "u-owner", role: "owner" }),
    },
    booking: { findMany: vi.fn().mockResolvedValue(candidates) },
    $transaction: vi.fn(
      async (callback: (tx: unknown) => Promise<unknown>) => callback(tx),
    ),
  } as unknown as PrismaService & Record<string, ReturnType<typeof vi.fn>>;
  return { prisma, tx };
}

describe("BookingsAutoReleaseService", () => {
  it("booking lewat dengan sisa dibatalkan: sesi dihapus, log mencatat DP hangus", async () => {
    const { prisma, tx } = mockPrisma([candidate()]);
    const service = new BookingsAutoReleaseService(prisma);

    const released = await service.releaseExpiredBookings();

    expect(released).toBe(1);
    expect(tx.booking.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "b1", status: "booked" },
        data: { status: "cancelled" },
      }),
    );
    expect(tx.bookingSession.deleteMany).toHaveBeenCalledWith({
      where: { bookingId: "b1" },
    });
    const activity = tx.activityLog.create.mock.calls[0]?.[0]?.data as {
      title: string;
      reason: string;
      actorName: string;
      description: string;
    };
    expect(activity?.title).toBe("Dibatalkan otomatis");
    expect(activity?.reason).toBe("AUTO_RELEASE");
    expect(activity?.actorName).toBe("Sistem");
    expect(activity?.description).toContain("DP terhangus");
  });

  it("booking lewat yang sudah lunas tidak disentuh", async () => {
    const { prisma, tx } = mockPrisma([
      candidate({ transactions: [{ amount: 220000, status: "verified" }] }),
    ]);
    const service = new BookingsAutoReleaseService(prisma);

    const released = await service.releaseExpiredBookings();

    expect(released).toBe(0);
    expect(tx.booking.updateMany).not.toHaveBeenCalled();
  });

  it("tanpa owner aktif, tidak ada yang dilepas", async () => {
    const prisma = mockPrisma([candidate()]).prisma;
    (
      prisma as unknown as { user: { findFirst: ReturnType<typeof vi.fn> } }
    ).user.findFirst.mockResolvedValue(null);
    const service = new BookingsAutoReleaseService(prisma);

    expect(await service.releaseExpiredBookings()).toBe(0);
  });
});
