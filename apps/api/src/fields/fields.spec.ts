import { BadRequestException, NotFoundException } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";

import {
  createFieldTypeSchema,
  createFieldUnitSchema,
} from "@repo/contracts/fields";

import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import type { PrismaService } from "../prisma/prisma.service.js";
import { FieldTypesService } from "./field-types.service.js";
import { FieldUnitsService } from "./field-units.service.js";

function mockPrisma(
  overrides: {
    fieldType?: Record<string, unknown>;
    fieldUnit?: Record<string, unknown>;
  } = {},
) {
  return {
    fieldType: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      ...overrides.fieldType,
    },
    fieldUnit: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
      ...overrides.fieldUnit,
    },
  } as unknown as PrismaService & {
    fieldType: Record<string, ReturnType<typeof vi.fn>>;
    fieldUnit: Record<string, ReturnType<typeof vi.fn>>;
  };
}

function codeOf(error: unknown) {
  return (error as { getResponse(): { code?: string } }).getResponse().code;
}

describe("FieldTypesService", () => {
  it("create membuat tipe aktif", async () => {
    const created = { id: "ft1", name: "Vinyl", isActive: true };
    const prisma = mockPrisma({
      fieldType: { create: vi.fn().mockResolvedValue(created) },
    });
    await expect(
      new FieldTypesService(prisma).create({ name: "Vinyl" }),
    ).resolves.toBe(created);
    expect(prisma.fieldType.create).toHaveBeenCalledWith({
      data: { name: "Vinyl" },
    });
  });

  it("update id asing → 404 FIELD_TYPE_NOT_FOUND", async () => {
    const prisma = mockPrisma({
      fieldType: { findUnique: vi.fn().mockResolvedValue(null) },
    });
    const error = await new FieldTypesService(prisma)
      .update("asing", { name: "Baru" })
      .catch((e) => e);
    expect(error).toBeInstanceOf(NotFoundException);
    expect(codeOf(error)).toBe("FIELD_TYPE_NOT_FOUND");
  });

  it("nonaktifkan tipe berunit aktif → 400 FIELD_TYPE_HAS_ACTIVE_UNITS", async () => {
    const prisma = mockPrisma({
      fieldType: {
        findUnique: vi.fn().mockResolvedValue({ id: "ft1", isActive: true }),
      },
      fieldUnit: { count: vi.fn().mockResolvedValue(2) },
    });
    const error = await new FieldTypesService(prisma)
      .updateStatus("ft1", { isActive: false })
      .catch((e) => e);
    expect(error).toBeInstanceOf(BadRequestException);
    expect(codeOf(error)).toBe("FIELD_TYPE_HAS_ACTIVE_UNITS");
    expect(prisma.fieldType.update).not.toHaveBeenCalled();
  });

  it("nonaktifkan tipe tanpa unit aktif → sukses", async () => {
    const updated = { id: "ft1", name: "Vinyl", isActive: false };
    const prisma = mockPrisma({
      fieldType: {
        findUnique: vi.fn().mockResolvedValue({ id: "ft1", isActive: true }),
        update: vi.fn().mockResolvedValue(updated),
      },
      fieldUnit: { count: vi.fn().mockResolvedValue(0) },
    });
    await expect(
      new FieldTypesService(prisma).updateStatus("ft1", { isActive: false }),
    ).resolves.toBe(updated);
    expect(prisma.fieldType.update).toHaveBeenCalledWith({
      where: { id: "ft1" },
      data: { isActive: false },
    });
  });
});

describe("FieldUnitsService", () => {
  it("create dengan fieldTypeId asing → 404 FIELD_TYPE_NOT_FOUND", async () => {
    const prisma = mockPrisma({
      fieldType: { findUnique: vi.fn().mockResolvedValue(null) },
    });
    const error = await new FieldUnitsService(prisma)
      .create({ name: "Vinyl 1", fieldTypeId: "asing" })
      .catch((e) => e);
    expect(error).toBeInstanceOf(NotFoundException);
    expect(codeOf(error)).toBe("FIELD_TYPE_NOT_FOUND");
    expect(prisma.fieldUnit.create).not.toHaveBeenCalled();
  });

  it("create dengan tipe valid → sukses", async () => {
    const created = {
      id: "fu1",
      name: "Vinyl 1",
      fieldTypeId: "ft1",
      isActive: true,
    };
    const prisma = mockPrisma({
      fieldType: { findUnique: vi.fn().mockResolvedValue({ id: "ft1" }) },
      fieldUnit: { create: vi.fn().mockResolvedValue(created) },
    });
    await expect(
      new FieldUnitsService(prisma).create({
        name: "Vinyl 1",
        fieldTypeId: "ft1",
      }),
    ).resolves.toBe(created);
  });

  it("update pindah ke tipe asing → 404 FIELD_TYPE_NOT_FOUND", async () => {
    const prisma = mockPrisma({
      fieldUnit: { findUnique: vi.fn().mockResolvedValue({ id: "fu1" }) },
      fieldType: { findUnique: vi.fn().mockResolvedValue(null) },
    });
    const error = await new FieldUnitsService(prisma)
      .update("fu1", { name: "Vinyl 1", fieldTypeId: "asing" })
      .catch((e) => e);
    expect(error).toBeInstanceOf(NotFoundException);
    expect(codeOf(error)).toBe("FIELD_TYPE_NOT_FOUND");
  });

  it("update id asing → 404 FIELD_UNIT_NOT_FOUND", async () => {
    const prisma = mockPrisma({
      fieldUnit: { findUnique: vi.fn().mockResolvedValue(null) },
    });
    const error = await new FieldUnitsService(prisma)
      .update("asing", { name: "X", fieldTypeId: "ft1" })
      .catch((e) => e);
    expect(error).toBeInstanceOf(NotFoundException);
    expect(codeOf(error)).toBe("FIELD_UNIT_NOT_FOUND");
  });

  it("nonaktifkan unit → sukses tanpa menyentuh riwayat", async () => {
    const updated = { id: "fu1", isActive: false };
    const prisma = mockPrisma({
      fieldUnit: {
        findUnique: vi.fn().mockResolvedValue({ id: "fu1", isActive: true }),
        update: vi.fn().mockResolvedValue(updated),
      },
    });
    await expect(
      new FieldUnitsService(prisma).updateStatus("fu1", { isActive: false }),
    ).resolves.toBe(updated);
    expect(prisma.fieldUnit.update).toHaveBeenCalledWith({
      where: { id: "fu1" },
      data: { isActive: false },
    });
  });
});

describe("field schemas via ZodValidationPipe", () => {
  it("menolak nama tipe kosong dengan code VALIDATION_ERROR", () => {
    const pipe = new ZodValidationPipe(createFieldTypeSchema);
    try {
      pipe.transform({ name: "  " }, { type: "body" });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect(codeOf(error)).toBe("VALIDATION_ERROR");
    }
  });

  it("menolak unit tanpa fieldTypeId dengan code VALIDATION_ERROR", () => {
    const pipe = new ZodValidationPipe(createFieldUnitSchema);
    try {
      pipe.transform({ name: "Vinyl 1" }, { type: "body" });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect(codeOf(error)).toBe("VALIDATION_ERROR");
    }
  });
});
