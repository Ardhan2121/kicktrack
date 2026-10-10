import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type {
  CreateFieldTypeInput,
  FieldStatusUpdate,
  UpdateFieldTypeInput,
} from "@repo/contracts/fields";

import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class FieldTypesService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.fieldType.findMany({ orderBy: { name: "asc" } });
  }

  create(input: CreateFieldTypeInput) {
    return this.prisma.fieldType.create({ data: input });
  }

  async update(id: string, input: UpdateFieldTypeInput) {
    await this.ensureExists(id);
    return this.prisma.fieldType.update({ where: { id }, data: input });
  }

  async updateStatus(id: string, input: FieldStatusUpdate) {
    const existing = await this.ensureExists(id);
    if (!input.isActive && existing.isActive) {
      const activeUnits = await this.prisma.fieldUnit.count({
        where: { fieldTypeId: id, isActive: true },
      });
      if (activeUnits > 0) {
        throw new BadRequestException({
          code: "FIELD_TYPE_HAS_ACTIVE_UNITS",
          message:
            "Nonaktifkan seluruh unit aktif tipe ini sebelum menonaktifkan tipenya.",
        });
      }
    }
    return this.prisma.fieldType.update({
      where: { id },
      data: { isActive: input.isActive },
    });
  }

  private async ensureExists(id: string) {
    const found = await this.prisma.fieldType.findUnique({ where: { id } });
    if (!found) {
      throw new NotFoundException({
        code: "FIELD_TYPE_NOT_FOUND",
        message: "Tipe lapangan tidak ditemukan.",
      });
    }
    return found;
  }
}
