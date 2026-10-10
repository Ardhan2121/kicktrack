import { Injectable, NotFoundException } from "@nestjs/common";
import type {
  CreateFieldUnitInput,
  FieldStatusUpdate,
  UpdateFieldUnitInput,
} from "@repo/contracts/fields";

import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class FieldUnitsService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.fieldUnit.findMany({ orderBy: { name: "asc" } });
  }

  async create(input: CreateFieldUnitInput) {
    await this.ensureTypeExists(input.fieldTypeId);
    return this.prisma.fieldUnit.create({ data: input });
  }

  async update(id: string, input: UpdateFieldUnitInput) {
    await this.ensureExists(id);
    await this.ensureTypeExists(input.fieldTypeId);
    return this.prisma.fieldUnit.update({ where: { id }, data: input });
  }

  async updateStatus(id: string, input: FieldStatusUpdate) {
    await this.ensureExists(id);
    return this.prisma.fieldUnit.update({
      where: { id },
      data: { isActive: input.isActive },
    });
  }

  private async ensureExists(id: string) {
    const found = await this.prisma.fieldUnit.findUnique({ where: { id } });
    if (!found) {
      throw new NotFoundException({
        code: "FIELD_UNIT_NOT_FOUND",
        message: "Unit lapangan tidak ditemukan.",
      });
    }
    return found;
  }

  private async ensureTypeExists(fieldTypeId: string) {
    const found = await this.prisma.fieldType.findUnique({
      where: { id: fieldTypeId },
    });
    if (!found) {
      throw new NotFoundException({
        code: "FIELD_TYPE_NOT_FOUND",
        message: "Tipe lapangan tidak ditemukan.",
      });
    }
    return found;
  }
}
