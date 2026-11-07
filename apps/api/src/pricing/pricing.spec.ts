import { BadRequestException } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";

import {
  upsertPricingSlotsSchema,
  type UpsertPricingSlotsInput,
} from "@repo/contracts/pricing";

import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { AppError } from "../common/errors/app-error.js";
import type { PrismaService } from "../prisma/prisma.service.js";
import { PricingService } from "./pricing.service.js";

function mockPrisma(
  overrides: {
    fieldType?: Record<string, unknown>;
    pricingSlot?: Record<string, unknown>;
    venueSettings?: Record<string, unknown>;
  } = {},
) {
  const prisma = {
    fieldType: {
      findUnique: vi.fn().mockResolvedValue({ id: "ft1" }),
      ...overrides.fieldType,
    },
    venueSettings: {
      findFirst: vi.fn().mockResolvedValue({
        operatingHours: [
          { day: 1, isOpen: true, openTime: "08:00", closeTime: "22:00" },
        ],
      }),
      ...overrides.venueSettings,
    },
    pricingSlot: {
      findMany: vi.fn().mockResolvedValue([]),
      upsert: vi.fn(),
      deleteMany: vi.fn(),
      ...overrides.pricingSlot,
    },
    $transaction: (fn: (tx: unknown) => Promise<unknown>) => fn(prisma),
  };
  return prisma as unknown as PrismaService & {
    fieldType: Record<string, ReturnType<typeof vi.fn>>;
    venueSettings: Record<string, ReturnType<typeof vi.fn>>;
    pricingSlot: Record<string, ReturnType<typeof vi.fn>>;
  };
}

function codeOf(error: unknown) {
  return (error as { getResponse(): { code?: string } }).getResponse().code;
}

const baseInput: UpsertPricingSlotsInput = {
  slots: [{ day: 1, startTime: "08:00", pricePerSession: 80000 }],
};

const slotRow = {
  id: "ps1",
  fieldTypeId: "ft1",
  ...baseInput.slots[0],
};

describe("PricingService", () => {
  it("upsert memanggil transaction + upsert per slot", async () => {
    const prisma = mockPrisma({
      pricingSlot: {
        findMany: vi.fn().mockResolvedValue([slotRow]),
        upsert: vi.fn().mockResolvedValue(slotRow),
      },
    });
    await expect(
      new PricingService(prisma).upsert("ft1", baseInput),
    ).resolves.toEqual([slotRow]);
    expect(prisma.pricingSlot.upsert).toHaveBeenCalledWith({
      where: {
        fieldTypeId_day_startTime: {
          fieldTypeId: "ft1",
          day: 1,
          startTime: "08:00",
        },
      },
      create: {
        fieldTypeId: "ft1",
        day: 1,
        startTime: "08:00",
        pricePerSession: 80000,
      },
      update: { pricePerSession: 80000 },
    });
  });

  it("fieldTypeId asing → 404 FIELD_TYPE_NOT_FOUND", async () => {
    const prisma = mockPrisma({
      fieldType: { findUnique: vi.fn().mockResolvedValue(null) },
    });
    const error = await new PricingService(prisma)
      .upsert("asing", baseInput)
      .catch((e) => e);
    expect(error).toBeInstanceOf(AppError);
    expect(codeOf(error)).toBe("FIELD_TYPE_NOT_FOUND");
    expect(prisma.pricingSlot.upsert).not.toHaveBeenCalled();
  });

  it("slot di luar jam operasional → 400 PRICING_SLOTS_INVALID", async () => {
    const prisma = mockPrisma({});
    const error = await new PricingService(prisma)
      .upsert("ft1", {
        slots: [{ day: 1, startTime: "06:00", pricePerSession: 50000 }],
      })
      .catch((e) => e);
    expect(error).toBeInstanceOf(AppError);
    expect(codeOf(error)).toBe("PRICING_SLOTS_INVALID");
    expect(prisma.pricingSlot.upsert).not.toHaveBeenCalled();
  });

  it("slot pada hari venue tutup → 400 PRICING_SLOTS_INVALID", async () => {
    const prisma = mockPrisma({
      venueSettings: {
        findFirst: vi.fn().mockResolvedValue({
          operatingHours: [
            { day: 1, isOpen: false, openTime: "08:00", closeTime: "22:00" },
          ],
        }),
      },
    });
    const error = await new PricingService(prisma)
      .upsert("ft1", baseInput)
      .catch((e) => e);
    expect(codeOf(error)).toBe("PRICING_SLOTS_INVALID");
  });
});

describe("upsertPricingSlotsSchema via ZodValidationPipe", () => {
  it("menolak harga nol dengan code VALIDATION_ERROR", () => {
    const pipe = new ZodValidationPipe(upsertPricingSlotsSchema);
    try {
      pipe.transform(
        { slots: [{ day: 1, startTime: "08:00", pricePerSession: 0 }] },
        { type: "body" },
      );
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect(codeOf(error)).toBe("VALIDATION_ERROR");
    }
  });

  it("menolak jam dengan menit selain 00", () => {
    const pipe = new ZodValidationPipe(upsertPricingSlotsSchema);
    try {
      pipe.transform(
        { slots: [{ day: 1, startTime: "08:30", pricePerSession: 50000 }] },
        { type: "body" },
      );
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect(codeOf(error)).toBe("VALIDATION_ERROR");
    }
  });
});
