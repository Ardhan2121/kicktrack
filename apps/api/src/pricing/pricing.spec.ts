import { BadRequestException, NotFoundException } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";

import { createPricingRuleSchema } from "@repo/contracts/pricing";
import type { Weekday } from "@repo/contracts/shared/weekday";

import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import type { PrismaService } from "../prisma/prisma.service.js";
import { PricingService } from "./pricing.service.js";

function mockPrisma(
  overrides: {
    fieldType?: Record<string, unknown>;
    pricingRule?: Record<string, unknown>;
  } = {},
) {
  return {
    fieldType: {
      findUnique: vi.fn(),
      ...overrides.fieldType,
    },
    pricingRule: {
      findMany: vi.fn().mockResolvedValue([]),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      ...overrides.pricingRule,
    },
  } as unknown as PrismaService & {
    fieldType: Record<string, ReturnType<typeof vi.fn>>;
    pricingRule: Record<string, ReturnType<typeof vi.fn>>;
  };
}

function codeOf(error: unknown) {
  return (error as { getResponse(): { code?: string } }).getResponse().code;
}

const baseInput = {
  fieldTypeId: "ft1",
  days: [1, 2, 3, 4, 5] as Weekday[],
  startTime: "08:00",
  endTime: "16:00",
  pricePerSession: 80000,
};

describe("PricingService", () => {
  it("create dengan tipe valid dan tanpa overlap → sukses", async () => {
    const created = { id: "pr1", ...baseInput, isActive: true };
    const prisma = mockPrisma({
      fieldType: { findUnique: vi.fn().mockResolvedValue({ id: "ft1" }) },
      pricingRule: {
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockResolvedValue(created),
      },
    });
    await expect(new PricingService(prisma).create(baseInput)).resolves.toEqual(
      created,
    );
    expect(prisma.pricingRule.create).toHaveBeenCalledWith({
      data: baseInput,
    });
  });

  it("create dengan fieldTypeId asing → 404 FIELD_TYPE_NOT_FOUND", async () => {
    const prisma = mockPrisma({
      fieldType: { findUnique: vi.fn().mockResolvedValue(null) },
    });
    const error = await new PricingService(prisma)
      .create(baseInput)
      .catch((e) => e);
    expect(error).toBeInstanceOf(NotFoundException);
    expect(codeOf(error)).toBe("FIELD_TYPE_NOT_FOUND");
    expect(prisma.pricingRule.create).not.toHaveBeenCalled();
  });

  it("create bertumpuk hari + jam sama → 400 PRICING_RULE_OVERLAP", async () => {
    const prisma = mockPrisma({
      fieldType: { findUnique: vi.fn().mockResolvedValue({ id: "ft1" }) },
      pricingRule: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: "pr0",
            fieldTypeId: "ft1",
            days: [5, 6, 7],
            startTime: "15:00",
            endTime: "22:00",
            isActive: true,
          },
        ]),
      },
    });
    const error = await new PricingService(prisma)
      .create({ ...baseInput, days: [5], startTime: "14:00", endTime: "16:00" })
      .catch((e) => e);
    expect(error).toBeInstanceOf(BadRequestException);
    expect(codeOf(error)).toBe("PRICING_RULE_OVERLAP");
    expect(prisma.pricingRule.create).not.toHaveBeenCalled();
  });

  it("create beda hari walau jam sama → sukses", async () => {
    const created = { id: "pr2", ...baseInput, isActive: true };
    const prisma = mockPrisma({
      fieldType: { findUnique: vi.fn().mockResolvedValue({ id: "ft1" }) },
      pricingRule: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: "pr0",
            fieldTypeId: "ft1",
            days: [6, 7],
            startTime: "08:00",
            endTime: "16:00",
            isActive: true,
          },
        ]),
        create: vi.fn().mockResolvedValue(created),
      },
    });
    await expect(
      new PricingService(prisma).create(baseInput),
    ).resolves.toEqual(created);
  });

  it("create jam bersentuhan (end == start) → sukses, tidak dianggap overlap", async () => {
    const created = { id: "pr3", ...baseInput, isActive: true };
    const prisma = mockPrisma({
      fieldType: { findUnique: vi.fn().mockResolvedValue({ id: "ft1" }) },
      pricingRule: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: "pr0",
            fieldTypeId: "ft1",
            days: [1, 2, 3, 4, 5],
            startTime: "16:00",
            endTime: "22:00",
            isActive: true,
          },
        ]),
        create: vi.fn().mockResolvedValue(created),
      },
    });
    await expect(
      new PricingService(prisma).create(baseInput),
    ).resolves.toEqual(created);
  });

  it("update id asing → 404 PRICING_RULE_NOT_FOUND", async () => {
    const prisma = mockPrisma({
      pricingRule: { findUnique: vi.fn().mockResolvedValue(null) },
    });
    const error = await new PricingService(prisma)
      .update("asing", baseInput)
      .catch((e) => e);
    expect(error).toBeInstanceOf(NotFoundException);
    expect(codeOf(error)).toBe("PRICING_RULE_NOT_FOUND");
  });

  it("update menabrak aturan lain → 400 PRICING_RULE_OVERLAP", async () => {
    const prisma = mockPrisma({
      fieldType: { findUnique: vi.fn().mockResolvedValue({ id: "ft1" }) },
      pricingRule: {
        findUnique: vi.fn().mockResolvedValue({ id: "pr1", ...baseInput }),
        findMany: vi.fn().mockResolvedValue([
          {
            id: "pr0",
            fieldTypeId: "ft1",
            days: [1],
            startTime: "09:00",
            endTime: "12:00",
            isActive: true,
          },
        ]),
      },
    });
    const error = await new PricingService(prisma)
      .update("pr1", baseInput)
      .catch((e) => e);
    expect(error).toBeInstanceOf(BadRequestException);
    expect(codeOf(error)).toBe("PRICING_RULE_OVERLAP");
    expect(prisma.pricingRule.update).not.toHaveBeenCalled();
  });

  it("aktivasi ulang yang menabrak → 400 PRICING_RULE_OVERLAP", async () => {
    const prisma = mockPrisma({
      pricingRule: {
        findUnique: vi.fn().mockResolvedValue({
          id: "pr1",
          fieldTypeId: "ft1",
          days: [1],
          startTime: "10:00",
          endTime: "12:00",
          isActive: false,
        }),
        findMany: vi.fn().mockResolvedValue([
          {
            id: "pr0",
            fieldTypeId: "ft1",
            days: [1],
            startTime: "09:00",
            endTime: "11:00",
            isActive: true,
          },
        ]),
      },
    });
    const error = await new PricingService(prisma)
      .updateStatus("pr1", { isActive: true })
      .catch((e) => e);
    expect(error).toBeInstanceOf(BadRequestException);
    expect(codeOf(error)).toBe("PRICING_RULE_OVERLAP");
  });

  it("nonaktifkan rule → sukses tanpa cek overlap", async () => {
    const updated = { id: "pr1", days: [], isActive: false };
    const prisma = mockPrisma({
      pricingRule: {
        findUnique: vi.fn().mockResolvedValue({ id: "pr1", isActive: true }),
        update: vi.fn().mockResolvedValue(updated),
      },
    });
    await expect(
      new PricingService(prisma).updateStatus("pr1", { isActive: false }),
    ).resolves.toEqual(updated);
    expect(prisma.pricingRule.update).toHaveBeenCalledWith({
      where: { id: "pr1" },
      data: { isActive: false },
    });
  });
});

describe("pricing schemas via ZodValidationPipe", () => {
  it("menolak endTime <= startTime dengan code VALIDATION_ERROR", () => {
    const pipe = new ZodValidationPipe(createPricingRuleSchema);
    try {
      pipe.transform(
        { ...baseInput, startTime: "16:00", endTime: "08:00" },
        { type: "body" },
      );
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect(codeOf(error)).toBe("VALIDATION_ERROR");
    }
  });

  it("menolak days kosong dengan code VALIDATION_ERROR", () => {
    const pipe = new ZodValidationPipe(createPricingRuleSchema);
    try {
      pipe.transform({ ...baseInput, days: [] }, { type: "body" });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect(codeOf(error)).toBe("VALIDATION_ERROR");
    }
  });
});
