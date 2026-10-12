import { describe, expect, it, vi } from "vitest";

import type { PrismaService } from "../prisma/prisma.service.js";
import { ScheduleService } from "./schedule.service.js";

function sessionRow(overrides: Record<string, unknown> = {}) {
  return {
    id: "s1",
    fieldUnitId: "u1",
    date: "2026-10-17",
    startTime: "15:00",
    endTime: "16:00",
    booking: {
      fieldTypeId: "ft1",
      status: "booked",
      totalPrice: 75000,
      customer: { name: "Budi" },
    },
    ...overrides,
  };
}

function mockPrisma(sessions: unknown[] = [sessionRow()]) {
  return {
    bookingSession: {
      findMany: vi.fn().mockResolvedValue(sessions),
    },
  } as unknown as PrismaService & {
    bookingSession: { findMany: ReturnType<typeof vi.fn> };
  };
}

describe("ScheduleService", () => {
  it("memetakan sesi ke entri jadwal", async () => {
    const prisma = mockPrisma();
    const result = await new ScheduleService(prisma).list({
      date: "2026-10-17",
    });
    expect(prisma.bookingSession.findMany).toHaveBeenCalledWith({
      where: { date: "2026-10-17" },
      include: {
        booking: { include: { customer: { select: { name: true } } } },
      },
      orderBy: [{ fieldUnitId: "asc" }, { startTime: "asc" }],
    });
    expect(result.entries).toEqual([
      {
        id: "s1",
        fieldTypeId: "ft1",
        fieldUnitId: "u1",
        date: "2026-10-17",
        startTime: "15:00",
        endTime: "16:00",
        customerName: "Budi",
        status: "booked",
        totalPrice: 75000,
      },
    ]);
  });

  it("filter tipe diteruskan ke relasi booking", async () => {
    const prisma = mockPrisma();
    await new ScheduleService(prisma).list({
      date: "2026-10-17",
      fieldTypeId: "ft1",
    });
    expect(prisma.bookingSession.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { date: "2026-10-17", booking: { fieldTypeId: "ft1" } },
      }),
    );
  });

  it("tanggal kosong → entries kosong", async () => {
    const prisma = mockPrisma([]);
    const result = await new ScheduleService(prisma).list({
      date: "2026-10-18",
    });
    expect(result).toEqual({ entries: [] });
  });
});
