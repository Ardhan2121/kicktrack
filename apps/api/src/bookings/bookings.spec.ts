import { describe, expect, it, vi } from "vitest";
import { Prisma } from "@prisma/client";

import type { AvailabilityResponse } from "@repo/contracts/bookings";
import type { PrismaService } from "../prisma/prisma.service.js";
import type { AvailabilityService } from "./availability.service.js";
import { newBookingCode, newReceiptNumber } from "./booking-code.js";
import { BookingsService } from "./bookings.service.js";

function mockPrisma(
  overrides: {
    customer?: Record<string, unknown>;
    booking?: Record<string, unknown>;
  } = {},
) {
  return {
    customer: { findUnique: vi.fn(), ...overrides.customer },
    booking: { create: vi.fn(), ...overrides.booking },
  } as unknown as PrismaService & {
    customer: Record<string, ReturnType<typeof vi.fn>>;
    booking: Record<string, ReturnType<typeof vi.fn>>;
  };
}

function mockAvailability(quote: AvailabilityResponse) {
  return {
    getAvailability: vi.fn().mockResolvedValue(quote),
  } as unknown as AvailabilityService;
}

function codeOf(error: unknown) {
  return (error as { getResponse(): { code?: string } }).getResponse().code;
}

function p2002(target: string[]) {
  return new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
    code: "P2002",
    clientVersion: "test",
    meta: { target },
  });
}

function quote(
  overrides: Partial<AvailabilityResponse> = {},
): AvailabilityResponse {
  return {
    isAvailable: true,
    sessions: [
      { startTime: "15:00", endTime: "16:00", pricePerSession: 100000 },
      { startTime: "16:00", endTime: "17:00", pricePerSession: 120000 },
    ],
    totalPrice: 220000,
    minimumDownPaymentPercent: 50,
    minimumDownPayment: 110000,
    availableUnitIds: ["u1", "u2"],
    ...overrides,
  };
}

function createdRow(overrides: Record<string, unknown> = {}) {
  return {
    id: "b1",
    code: "BK-20261017-X7K2",
    source: "walk-in",
    date: "2026-10-17",
    status: "booked",
    totalPrice: 220000,
    minimumDownPaymentPercent: 50,
    minimumDownPayment: 110000,
    createdAt: new Date("2026-10-12T00:00:00Z"),
    customer: { id: "c1", name: "Budi", phone: "6281", teamName: "" },
    fieldType: { id: "t1", name: "Futsal" },
    fieldUnit: { id: "u1", name: "A1" },
    sessions: [
      { startTime: "15:00", endTime: "16:00", pricePerSession: 100000 },
      { startTime: "16:00", endTime: "17:00", pricePerSession: 120000 },
    ],
    transactions: [],
    activities: [],
    createdBy: { name: "Kasir" },
    ...overrides,
  };
}

const baseInput = {
  customerId: "c1",
  source: "walk-in",
  fieldTypeId: "t1",
  date: "2026-10-17",
  startTime: "15:00",
  sessionCount: 2,
  paymentAmount: 150000,
} as const;

const activeCustomer = { id: "c1", isActive: true };

describe("booking-code helper", () => {
  it("format BK-tanggal-acak 4 char tanpa huruf ambigu", () => {
    expect(newBookingCode("2026-10-17")).toMatch(/^BK-20261017-[A-Z2-9]{4}$/);
    expect(newReceiptNumber("2026-10-12")).toMatch(/^KW-20261012-[A-Z2-9]{4}$/);
  });

  it("dua kode berurutan tidak sama", () => {
    expect(newBookingCode("2026-10-17")).not.toBe(newBookingCode("2026-10-17"));
  });
});

describe("BookingsService", () => {
  it("bayar 0 ditolak → 400 INSUFFICIENT_DOWN_PAYMENT", async () => {
    const prisma = mockPrisma({
      customer: { findUnique: vi.fn().mockResolvedValue(activeCustomer) },
    });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    const error = await service
      .create({ ...baseInput, paymentAmount: 0 }, "kasir1", "Kasir")
      .catch((e) => e);
    expect(codeOf(error)).toBe("INSUFFICIENT_DOWN_PAYMENT");
    expect(prisma.booking.create).not.toHaveBeenCalled();
  });

  it("sukses dengan DP cukup → transaksi verified ikut terbuat", async () => {
    const created = createdRow({
      transactions: [
        {
          id: "t1",
          receiptNumber: "KW-20261012-AB12",
          amount: 150000,
          status: "verified",
          createdAt: new Date("2026-10-12T00:00:00Z"),
        },
      ],
    });
    const prisma = mockPrisma({
      customer: { findUnique: vi.fn().mockResolvedValue(activeCustomer) },
      booking: { create: vi.fn().mockResolvedValue(created) },
    });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    const result = await service.create(
      { ...baseInput, paymentAmount: 150000 },
      "kasir1",
      "Kasir",
    );
    const data = (prisma.booking.create as ReturnType<typeof vi.fn>).mock
      .calls[0]![0].data;
    expect(data.transactions.create.receiptNumber).toMatch(
      /^KW-\d{8}-[A-Z2-9]{4}$/,
    );
    expect(data.transactions.create.status).toBe("verified");
    expect(data.transactions.create.verifiedById).toBe("kasir1");
    expect(data.activities.create.title).toBe("Booking dibuat");
    expect(data.activities.create.actorId).toBe("kasir1");
    expect(data.activities.create.actorName).toBe("Kasir");
    expect(result.payments).toHaveLength(1);
    expect(result.payments[0]?.receiptNumber).toBe("KW-20261012-AB12");
  });

  it("customer tidak ada → 404 CUSTOMER_NOT_FOUND", async () => {
    const prisma = mockPrisma({
      customer: { findUnique: vi.fn().mockResolvedValue(null) },
    });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    const error = await service
      .create({ ...baseInput }, "kasir1", "Kasir")
      .catch((e) => e);
    expect(codeOf(error)).toBe("CUSTOMER_NOT_FOUND");
  });

  it("customer nonaktif → 403 CUSTOMER_INACTIVE", async () => {
    const prisma = mockPrisma({
      customer: {
        findUnique: vi.fn().mockResolvedValue({ id: "c1", isActive: false }),
      },
    });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    const error = await service
      .create({ ...baseInput }, "kasir1", "Kasir")
      .catch((e) => e);
    expect(codeOf(error)).toBe("CUSTOMER_INACTIVE");
  });

  it("slot tidak tersedia → 409 SLOT_UNAVAILABLE", async () => {
    const prisma = mockPrisma({
      customer: { findUnique: vi.fn().mockResolvedValue(activeCustomer) },
    });
    const service = new BookingsService(
      prisma,
      mockAvailability(
        quote({ isAvailable: false, unavailableReason: "Penuh." }),
      ),
    );
    const error = await service
      .create({ ...baseInput }, "kasir1", "Kasir")
      .catch((e) => e);
    expect(codeOf(error)).toBe("SLOT_UNAVAILABLE");
    expect(prisma.booking.create).not.toHaveBeenCalled();
  });

  it("unit diminta tapi tidak bebas → 409", async () => {
    const prisma = mockPrisma({
      customer: { findUnique: vi.fn().mockResolvedValue(activeCustomer) },
    });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    const error = await service
      .create({ ...baseInput, fieldUnitId: "u9" }, "kasir1", "Kasir")
      .catch((e) => e);
    expect(codeOf(error)).toBe("SLOT_UNAVAILABLE");
  });

  it("DP kurang dari minimum → 400 INSUFFICIENT_DOWN_PAYMENT", async () => {
    const prisma = mockPrisma({
      customer: { findUnique: vi.fn().mockResolvedValue(activeCustomer) },
    });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    const error = await service
      .create({ ...baseInput, paymentAmount: 50000 }, "kasir1", "Kasir")
      .catch((e) => e);
    expect(codeOf(error)).toBe("INSUFFICIENT_DOWN_PAYMENT");
    expect(prisma.booking.create).not.toHaveBeenCalled();
  });

  it("bayar lebih dari total → 400 PAYMENT_EXCEEDS_TOTAL", async () => {
    const prisma = mockPrisma({
      customer: { findUnique: vi.fn().mockResolvedValue(activeCustomer) },
    });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    const error = await service
      .create({ ...baseInput, paymentAmount: 300000 }, "kasir1", "Kasir")
      .catch((e) => e);
    expect(codeOf(error)).toBe("PAYMENT_EXCEEDS_TOTAL");
    expect(prisma.booking.create).not.toHaveBeenCalled();
  });

  it("balapan slot (P2002 sesi) → 409 SLOT_UNAVAILABLE", async () => {
    const prisma = mockPrisma({
      customer: { findUnique: vi.fn().mockResolvedValue(activeCustomer) },
      booking: {
        create: vi
          .fn()
          .mockRejectedValue(p2002(["fieldUnitId", "date", "startTime"])),
      },
    });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    const error = await service
      .create({ ...baseInput }, "kasir1", "Kasir")
      .catch((e) => e);
    expect(codeOf(error)).toBe("SLOT_UNAVAILABLE");
  });

  it("tabrakan kode (P2002 code) → generate ulang dan sukses", async () => {
    const created = createdRow();
    const create = vi
      .fn()
      .mockRejectedValueOnce(p2002(["code"]))
      .mockResolvedValue(created);
    const prisma = mockPrisma({
      customer: { findUnique: vi.fn().mockResolvedValue(activeCustomer) },
      booking: { create },
    });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    const result = await service.create({ ...baseInput }, "kasir1", "Kasir");
    expect(create).toHaveBeenCalledTimes(2);
    expect(result.code).toBe("BK-20261017-X7K2");
  });
});

describe("BookingsService list/detail", () => {
  it("list kosong → array kosong", async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const prisma = mockPrisma({ booking: { findMany } });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    await expect(service.list()).resolves.toEqual([]);
  });

  it("list terisi → urut tanggal desc lalu dibuat desc", async () => {
    const findMany = vi
      .fn()
      .mockResolvedValue([
        createdRow({ id: "b1", date: "2026-10-17" }),
        createdRow({ id: "b2", date: "2026-10-16" }),
      ]);
    const prisma = mockPrisma({ booking: { findMany } });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    const result = await service.list();
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      }),
    );
    expect(result.map((booking) => booking.id)).toEqual(["b1", "b2"]);
    expect(result[0]?.history).toEqual([]);
  });

  it("findById ketemu → booking lengkap", async () => {
    const findUnique = vi.fn().mockResolvedValue(createdRow());
    const prisma = mockPrisma({ booking: { findUnique } });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    const result = await service.findById("b1");
    expect(findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "b1" } }),
    );
    expect(result.code).toBe("BK-20261017-X7K2");
    expect(result.customer.name).toBe("Budi");
  });

  it("findById mengembalikan riwayat dari activities", async () => {
    const findUnique = vi.fn().mockResolvedValue(
      createdRow({
        activities: [
          {
            id: "a1",
            title: "Status → checked-in",
            description: "booked menjadi checked-in.",
            actorName: "Kasir",
            createdAt: new Date("2026-10-13T00:00:00Z"),
          },
        ],
      }),
    );
    const prisma = mockPrisma({ booking: { findUnique } });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    const result = await service.findById("b1");
    expect(result.history).toEqual([
      {
        id: "a1",
        title: "Status → checked-in",
        description: "booked menjadi checked-in.",
        actorName: "Kasir",
        createdAt: "2026-10-13T00:00:00.000Z",
      },
    ]);
  });

  it("findById asing → 404 BOOKING_NOT_FOUND", async () => {
    const findUnique = vi.fn().mockResolvedValue(null);
    const prisma = mockPrisma({ booking: { findUnique } });
    const service = new BookingsService(prisma, mockAvailability(quote()));
    const error = await service.findById("asing").catch((e) => e);
    expect(codeOf(error)).toBe("BOOKING_NOT_FOUND");
  });
});
