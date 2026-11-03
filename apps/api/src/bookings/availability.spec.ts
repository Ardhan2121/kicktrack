import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { PrismaService } from "../prisma/prisma.service.js";
import { AvailabilityService } from "./availability.service.js";

// Fake "now": Sabtu 17 Oktober 2026, 10:00 WIB (Asia/Jakarta).
const NOW = new Date("2026-10-17T03:00:00Z");

const QUERY = {
  date: "2026-10-17",
  fieldTypeId: "ft1",
  startTime: "15:00",
  sessions: 3,
};

function mockPrisma(
  overrides: {
    fieldType?: Record<string, unknown>;
    venueSettings?: Record<string, unknown>;
    pricingSlot?: Record<string, unknown>;
    fieldUnit?: Record<string, unknown>;
    bookingSession?: Record<string, unknown>;
  } = {},
) {
  return {
    fieldType: {
      findUnique: vi
        .fn()
        .mockResolvedValue({ id: "ft1", name: "Sintetis", isActive: true }),
      ...overrides.fieldType,
    },
    venueSettings: {
      findFirst: vi.fn().mockResolvedValue({
        minDownPaymentPercent: 50,
        timezone: "Asia/Jakarta",
        operatingHours: [
          { day: 6, isOpen: true, openTime: "08:00", closeTime: "22:00" },
        ],
      }),
      ...overrides.venueSettings,
    },
    pricingSlot: {
      findMany: vi.fn().mockResolvedValue([
        { day: 6, startTime: "15:00", pricePerSession: 75000 },
        { day: 6, startTime: "16:00", pricePerSession: 75000 },
        { day: 6, startTime: "17:00", pricePerSession: 75000 },
      ]),
      ...overrides.pricingSlot,
    },
    fieldUnit: {
      findMany: vi.fn().mockResolvedValue([{ id: "u1" }, { id: "u2" }]),
      ...overrides.fieldUnit,
    },
    bookingSession: {
      findMany: vi.fn().mockResolvedValue([]),
      ...overrides.bookingSession,
    },
  } as unknown as PrismaService;
}

function codeOf(error: unknown) {
  return (error as { getResponse(): { code?: string } }).getResponse().code;
}

describe("AvailabilityService", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("slot bebas → harga, total, DP ceil, dan unit bebas", async () => {
    const prisma = mockPrisma({
      bookingSession: {
        findMany: vi.fn().mockResolvedValue([
          {
            fieldUnitId: "u1",
            startTime: "16:00",
            endTime: "17:00",
            booking: { status: "booked" },
          },
        ]),
      },
    });
    const result = await new AvailabilityService(prisma).getAvailability(QUERY);
    expect(result.isAvailable).toBe(true);
    expect(result.sessions).toHaveLength(3);
    expect(result.sessions[0]).toEqual({
      startTime: "15:00",
      endTime: "16:00",
      pricePerSession: 75000,
    });
    expect(result.totalPrice).toBe(225000);
    expect(result.minimumDownPaymentPercent).toBe(50);
    expect(result.minimumDownPayment).toBe(112500);
    expect(result.availableUnitIds).toEqual(["u2"]);
  });

  it("venue tutup → tidak tersedia", async () => {
    const prisma = mockPrisma({
      venueSettings: {
        findFirst: vi.fn().mockResolvedValue({
          minDownPaymentPercent: 50,
          timezone: "Asia/Jakarta",
          operatingHours: [
            { day: 6, isOpen: false, openTime: "08:00", closeTime: "22:00" },
          ],
        }),
      },
    });
    const result = await new AvailabilityService(prisma).getAvailability(QUERY);
    expect(result.isAvailable).toBe(false);
    expect(result.unavailableReason).toBe("Venue tutup pada tanggal tersebut.");
  });

  it("di luar jam operasional → tidak tersedia", async () => {
    const prisma = mockPrisma();
    const result = await new AvailabilityService(prisma).getAvailability({
      ...QUERY,
      date: "2026-10-24",
      startTime: "06:00",
      sessions: 1,
    });
    expect(result.isAvailable).toBe(false);
    expect(result.unavailableReason).toContain("jam operasional");
  });

  it("tanggal lampau → waktu mulai sudah lewat", async () => {
    const prisma = mockPrisma();
    const result = await new AvailabilityService(prisma).getAvailability({
      ...QUERY,
      date: "2026-10-16",
    });
    expect(result.isAvailable).toBe(false);
    expect(result.unavailableReason).toBe("Waktu mulai sudah lewat.");
  });

  it("jam mulai sudah lewat hari ini → tidak tersedia", async () => {
    const prisma = mockPrisma();
    const result = await new AvailabilityService(prisma).getAvailability({
      ...QUERY,
      startTime: "09:00",
      sessions: 1,
    });
    expect(result.isAvailable).toBe(false);
    expect(result.unavailableReason).toBe("Waktu mulai sudah lewat.");
  });

  it("jam mulai tepat pada waktu sekarang → tidak tersedia", async () => {
    const prisma = mockPrisma();
    const result = await new AvailabilityService(prisma).getAvailability({
      ...QUERY,
      startTime: "10:00",
      sessions: 1,
    });
    expect(result.isAvailable).toBe(false);
    expect(result.unavailableReason).toBe("Waktu mulai sudah lewat.");
  });

  it("slot masa depan → tersedia", async () => {
    const prisma = mockPrisma();
    const result = await new AvailabilityService(prisma).getAvailability({
      ...QUERY,
      date: "2026-10-24",
    });
    expect(result.isAvailable).toBe(true);
  });

  it("sesi tanpa tarif → tidak tersedia", async () => {
    const prisma = mockPrisma({
      pricingSlot: { findMany: vi.fn().mockResolvedValue([]) },
    });
    const result = await new AvailabilityService(prisma).getAvailability(QUERY);
    expect(result.isAvailable).toBe(false);
    expect(result.unavailableReason).toContain("Tarif");
  });

  it("semua unit terisi → tidak tersedia tapi harga tetap dihitung", async () => {
    const prisma = mockPrisma({
      bookingSession: {
        findMany: vi.fn().mockResolvedValue([
          {
            fieldUnitId: "u1",
            startTime: "15:00",
            endTime: "16:00",
            booking: { status: "booked" },
          },
          {
            fieldUnitId: "u2",
            startTime: "17:00",
            endTime: "18:00",
            booking: { status: "checked-in" },
          },
        ]),
      },
    });
    const result = await new AvailabilityService(prisma).getAvailability(QUERY);
    expect(result.isAvailable).toBe(false);
    expect(result.unavailableReason).toContain("unit");
    expect(result.totalPrice).toBe(225000);
  });

  it("sesi milik booking no-show tidak menghalangi", async () => {
    const prisma = mockPrisma({
      bookingSession: {
        findMany: vi.fn().mockResolvedValue([
          {
            fieldUnitId: "u1",
            startTime: "15:00",
            endTime: "16:00",
            booking: { status: "no-show" },
          },
          {
            fieldUnitId: "u2",
            startTime: "15:00",
            endTime: "16:00",
            booking: { status: "no-show" },
          },
        ]),
      },
    });
    const result = await new AvailabilityService(prisma).getAvailability(QUERY);
    expect(result.isAvailable).toBe(true);
    expect(result.availableUnitIds).toEqual(["u1", "u2"]);
  });

  it("tipe tak ada → 404 FIELD_TYPE_NOT_FOUND", async () => {
    const prisma = mockPrisma({
      fieldType: { findUnique: vi.fn().mockResolvedValue(null) },
    });
    const error = await new AvailabilityService(prisma)
      .getAvailability(QUERY)
      .catch((e: unknown) => e);
    expect(codeOf(error)).toBe("FIELD_TYPE_NOT_FOUND");
  });
});
