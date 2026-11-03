import { BadRequestException } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";

import { updateVenueSettingsSchema } from "@repo/contracts/venue";

import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import type { PrismaService } from "../prisma/prisma.service.js";
import { VenueSettingsService } from "./venue-settings.service.js";

const validInput = {
  operatingHours: ([1, 2, 3, 4, 5, 6, 7] as const).map((day) => ({
    day,
    isOpen: true,
    openTime: "08:00",
    closeTime: "22:00",
  })),
  timezone: "Asia/Jakarta",
  minDownPaymentPercent: 50,
};

function mockPrisma(overrides = {}) {
  return {
    venueSettings: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      ...overrides,
    },
    pricingSlot: {
      deleteMany: vi.fn(),
    },
  } as unknown as PrismaService;
}

describe("VenueSettingsService", () => {
  it("get mengembalikan baris yang ada", async () => {
    const row = { id: "vs1", ...validInput };
    const prisma = mockPrisma({ findFirst: vi.fn().mockResolvedValue(row) });
    await expect(new VenueSettingsService(prisma).get()).resolves.toBe(row);
  });

  it("get membuat default saat tabel kosong", async () => {
    const created = { id: "vs1" };
    const prisma = mockPrisma({
      findFirst: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockResolvedValue(created),
    });
    const service = new VenueSettingsService(prisma);
    await expect(service.get()).resolves.toBe(created);
    expect(prisma.venueSettings.create).toHaveBeenCalledWith({ data: {} });
  });

  it("update membuat baris saat belum ada", async () => {
    const created = { id: "vs1", ...validInput };
    const prisma = mockPrisma({
      findFirst: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockResolvedValue(created),
    });
    const service = new VenueSettingsService(prisma);
    await expect(service.update(validInput)).resolves.toBe(created);
    expect(prisma.venueSettings.create).toHaveBeenCalledWith({
      data: validInput,
    });
  });

  it("update menimpa baris singleton yang ada", async () => {
    const updated = { id: "vs1", ...validInput, timezone: "Asia/Makassar" };
    const prisma = mockPrisma({
      findFirst: vi.fn().mockResolvedValue({ id: "vs1" }),
      update: vi.fn().mockResolvedValue(updated),
    });
    const service = new VenueSettingsService(prisma);
    await expect(
      service.update({ ...validInput, timezone: "Asia/Makassar" }),
    ).resolves.toBe(updated);
    expect(prisma.venueSettings.update).toHaveBeenCalledWith({
      where: { id: "vs1" },
      data: { ...validInput, timezone: "Asia/Makassar" },
    });
  });
});

describe("updateVenueSettingsSchema via ZodValidationPipe", () => {
  const pipe = new ZodValidationPipe(updateVenueSettingsSchema);

  it("menerima input valid", () => {
    expect(pipe.transform(validInput, { type: "body" })).toEqual(validInput);
  });

  it("menolak timezone ngawur dengan code VALIDATION_ERROR", () => {
    try {
      pipe.transform({ ...validInput, timezone: "anjing" }, { type: "body" });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      const res = (error as BadRequestException).getResponse() as {
        code?: string;
      };
      expect(res.code).toBe("VALIDATION_ERROR");
    }
  });

  it("menolak jam tutup sebelum jam buka", () => {
    try {
      pipe.transform(
        {
          ...validInput,
          operatingHours: validInput.operatingHours.map((hour) => ({
            ...hour,
            openTime: "22:00",
            closeTime: "08:00",
          })),
        },
        { type: "body" },
      );
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
    }
  });

  it("menolak hari duplikat dengan code VALIDATION_ERROR", () => {
    try {
      pipe.transform(
        {
          ...validInput,
          operatingHours: validInput.operatingHours.map((hour, index) => ({
            ...hour,
            day: index === 6 ? (1 as const) : hour.day,
          })),
        },
        { type: "body" },
      );
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      const res = (error as BadRequestException).getResponse() as {
        code?: string;
      };
      expect(res.code).toBe("VALIDATION_ERROR");
    }
  });

  it("menolak hari bolong dengan code VALIDATION_ERROR", () => {
    try {
      pipe.transform(
        {
          ...validInput,
          operatingHours: validInput.operatingHours.map((hour, index) => ({
            ...hour,
            day: index === 6 ? (6 as const) : hour.day,
          })),
        },
        { type: "body" },
      );
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      const res = (error as BadRequestException).getResponse() as {
        code?: string;
      };
      expect(res.code).toBe("VALIDATION_ERROR");
    }
  });
});
