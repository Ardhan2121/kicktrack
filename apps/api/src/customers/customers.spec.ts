import { ConflictException, NotFoundException } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";

import type { PrismaService } from "../prisma/prisma.service.js";
import { CustomersService } from "./customers.service.js";

function mockPrisma(overrides: { customer?: Record<string, unknown> } = {}) {
  return {
    customer: {
      findMany: vi.fn().mockResolvedValue([]),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      ...overrides.customer,
    },
  } as unknown as PrismaService & {
    customer: Record<string, ReturnType<typeof vi.fn>>;
  };
}

function codeOf(error: unknown) {
  return (error as { getResponse(): { code?: string } }).getResponse().code;
}

function bookingRow(overrides: Record<string, unknown> = {}) {
  return {
    id: "b1",
    code: "FUT-0412",
    date: "2026-09-01",
    status: "completed",
    totalPrice: 100000,
    fieldType: { name: "Sintetis" },
    fieldUnit: { name: "A1" },
    sessions: [{ startTime: "08:00", endTime: "09:00" }],
    transactions: [],
    ...overrides,
  };
}

function customerRow(overrides: Record<string, unknown> = {}) {
  return {
    id: "c1",
    name: "Budi",
    phone: "6281234567890",
    email: "",
    teamName: "",
    notes: "",
    isActive: true,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    bookings: [],
    ...overrides,
  };
}

const baseInput = {
  name: "Budi",
  phone: "081234567890",
  email: "",
  teamName: "",
  notes: "",
};

const today = new Date().toISOString().slice(0, 10);

describe("CustomersService", () => {
  it("create 0812… → tersimpan 62812…", async () => {
    const created = customerRow({ bookings: [] });
    const prisma = mockPrisma({
      customer: {
        findUnique: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue(created),
      },
    });
    const result = await new CustomersService(prisma).create(baseInput);
    expect(prisma.customer.create).toHaveBeenCalledWith({
      data: { ...baseInput, phone: "6281234567890" },
      include: expect.anything(),
    });
    expect(result.phone).toBe("6281234567890");
  });

  it("create +62812… (tulisan beda, nomor sama) → kanonis sama", async () => {
    const created = customerRow({ bookings: [] });
    const prisma = mockPrisma({
      customer: {
        findUnique: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue(created),
      },
    });
    const result = await new CustomersService(prisma).create({
      ...baseInput,
      phone: "+62 812-3456-7890",
    });
    expect(result.phone).toBe("6281234567890");
  });

  it("create nomor sudah dipakai → 409 CUSTOMER_PHONE_CONFLICT", async () => {
    const prisma = mockPrisma({
      customer: {
        findUnique: vi.fn().mockResolvedValue(customerRow({ id: "c-lain" })),
      },
    });
    const error = await new CustomersService(prisma)
      .create(baseInput)
      .catch((e) => e);
    expect(error).toBeInstanceOf(ConflictException);
    expect(codeOf(error)).toBe("CUSTOMER_PHONE_CONFLICT");
    expect(prisma.customer.create).not.toHaveBeenCalled();
  });

  it("update ke nomor milik orang lain → 409", async () => {
    const prisma = mockPrisma({
      customer: {
        findUnique: vi.fn().mockResolvedValue(customerRow({ id: "c-lain" })),
      },
    });
    const error = await new CustomersService(prisma)
      .update("c1", { ...baseInput, phone: "081234567890" })
      .catch((e) => e);
    expect(error).toBeInstanceOf(ConflictException);
    expect(codeOf(error)).toBe("CUSTOMER_PHONE_CONFLICT");
  });

  it("update nomor sendiri → sukses", async () => {
    const existing = customerRow();
    const updated = customerRow({ name: "Budi Baru" });
    const prisma = mockPrisma({
      customer: {
        findUnique: vi.fn().mockResolvedValue(existing),
        update: vi.fn().mockResolvedValue(updated),
      },
    });
    const result = await new CustomersService(prisma).update("c1", {
      ...baseInput,
      name: "Budi Baru",
    });
    expect(result.name).toBe("Budi Baru");
  });

  it("get id asing → 404 CUSTOMER_NOT_FOUND", async () => {
    const prisma = mockPrisma({
      customer: { findUnique: vi.fn().mockResolvedValue(null) },
    });
    const error = await new CustomersService(prisma)
      .get("asing")
      .catch((e) => e);
    expect(error).toBeInstanceOf(NotFoundException);
    expect(codeOf(error)).toBe("CUSTOMER_NOT_FOUND");
  });

  it("get tanpa booking + baru daftar → segmen new + statistik nol", async () => {
    const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000);
    const prisma = mockPrisma({
      customer: {
        findUnique: vi
          .fn()
          .mockResolvedValue(
            customerRow({ createdAt: tenDaysAgo, bookings: [] }),
          ),
      },
    });
    const result = await new CustomersService(prisma).get("c1");
    expect(result.segment).toBe("new");
    expect(result.statistics).toEqual({
      completedBookings: 0,
      netPayments: 0,
      lastCompletedAt: null,
      noShows: 0,
    });
    expect(result.preferences.day).toBeNull();
    expect(result.registeredAt).toBe(tenDaysAgo.toISOString());
  });

  it("preferences.day kirim ISO weekday mentah (Senin=1) sesuai booking terbanyak", async () => {
    const bookings = [
      bookingRow({ id: "b1", date: "2026-09-07" }),
      bookingRow({ id: "b2", date: "2026-09-14" }),
      bookingRow({ id: "b3", date: "2026-09-08" }),
    ];
    const prisma = mockPrisma({
      customer: {
        findUnique: vi.fn().mockResolvedValue(customerRow({ bookings })),
      },
    });
    const result = await new CustomersService(prisma).get("c1");
    expect(result.preferences.day).toBe(1);
  });

  it("5 completed + 1 dalam 30 hari → loyal", async () => {
    const bookings = [
      bookingRow({ id: "b1", date: today }),
      bookingRow({ id: "b2", date: "2026-01-10" }),
      bookingRow({ id: "b3", date: "2026-02-10" }),
      bookingRow({ id: "b4", date: "2026-03-10" }),
      bookingRow({ id: "b5", date: "2026-04-10" }),
    ];
    const prisma = mockPrisma({
      customer: {
        findUnique: vi.fn().mockResolvedValue(customerRow({ bookings })),
      },
    });
    const result = await new CustomersService(prisma).get("c1");
    expect(result.segment).toBe("loyal");
    expect(result.statistics.completedBookings).toBe(5);
  });

  it("3 completed + 1 dalam 30 hari → active", async () => {
    const bookings = [
      bookingRow({ id: "b1", date: today }),
      bookingRow({ id: "b2", date: "2026-01-10" }),
      bookingRow({ id: "b3", date: "2026-02-10" }),
    ];
    const prisma = mockPrisma({
      customer: {
        findUnique: vi.fn().mockResolvedValue(customerRow({ bookings })),
      },
    });
    expect((await new CustomersService(prisma).get("c1")).segment).toBe(
      "active",
    );
  });

  it("completed terakhir >30 hari + daftar lama → passive", async () => {
    const bookings = [bookingRow({ id: "b1", date: "2026-01-10" })];
    const prisma = mockPrisma({
      customer: {
        findUnique: vi.fn().mockResolvedValue(customerRow({ bookings })),
      },
    });
    expect((await new CustomersService(prisma).get("c1")).segment).toBe(
      "passive",
    );
  });

  it("netPaid jumlahkan payment non-void + down-payment lama, abaikan void → outstanding benar", async () => {
    const bookings = [
      bookingRow({
        totalPrice: 200000,
        transactions: [
          {
            id: "t1",
            bookingId: "b1",
            createdAt: new Date("2026-09-01T10:00:00Z"),
            type: "payment",
            status: "verified",
            amount: 100000,
          },
          {
            id: "t2",
            bookingId: "b1",
            createdAt: new Date("2026-09-02T10:00:00Z"),
            type: "payment",
            status: "verified",
            amount: 20000,
          },
          {
            id: "t3",
            bookingId: "b1",
            createdAt: new Date("2026-09-03T10:00:00Z"),
            type: "payment",
            status: "void",
            amount: 50000,
          },
          {
            id: "t4",
            bookingId: "b1",
            createdAt: new Date("2026-09-04T10:00:00Z"),
            type: "down-payment",
            status: "verified",
            amount: 30000,
          },
        ],
      }),
    ];
    const prisma = mockPrisma({
      customer: {
        findUnique: vi.fn().mockResolvedValue(customerRow({ bookings })),
      },
    });
    const result = await new CustomersService(prisma).get("c1");
    expect(result.bookings[0]?.netPaid).toBe(150000);
    expect(result.bookings[0]?.outstanding).toBe(50000);
    expect(result.statistics.netPayments).toBe(150000);
  });

  it("nonaktifkan → sukses", async () => {
    const updated = customerRow({ isActive: false });
    const prisma = mockPrisma({
      customer: {
        findUnique: vi.fn().mockResolvedValue(customerRow()),
        update: vi.fn().mockResolvedValue(updated),
      },
    });
    const result = await new CustomersService(prisma).updateStatus("c1", {
      isActive: false,
    });
    expect(result.isActive).toBe(false);
    expect(prisma.customer.update).toHaveBeenCalledWith({
      where: { id: "c1" },
      data: { isActive: false },
      include: expect.anything(),
    });
  });

  it("list search + filter isActive → where benar", async () => {
    const prisma = mockPrisma({
      customer: { findMany: vi.fn().mockResolvedValue([]) },
    });
    await new CustomersService(prisma).list({
      search: "budi",
      isActive: "false",
    });
    expect(prisma.customer.findMany).toHaveBeenCalledWith({
      where: {
        isActive: false,
        OR: [
          { name: { contains: "budi" } },
          { teamName: { contains: "budi" } },
        ],
      },
      include: expect.anything(),
      orderBy: { name: "asc" },
    });
  });

  it("list search angka 0812 → cari phone 812…", async () => {
    const prisma = mockPrisma({
      customer: { findMany: vi.fn().mockResolvedValue([]) },
    });
    await new CustomersService(prisma).list({ search: "0812" });
    expect(prisma.customer.findMany).toHaveBeenCalledWith({
      where: {
        OR: [
          { name: { contains: "0812" } },
          { teamName: { contains: "0812" } },
          { phone: { contains: "812" } },
        ],
      },
      include: expect.anything(),
      orderBy: { name: "asc" },
    });
  });
});
