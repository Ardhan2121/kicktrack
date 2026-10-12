import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type {
  CreatePricingRuleInput,
  UpdatePricingRuleInput,
} from "@repo/contracts/pricing";
import type { StatusUpdate } from "@repo/contracts/shared/status";
import type { Weekday } from "@repo/contracts/shared/weekday";

import { PrismaService } from "../prisma/prisma.service.js";

interface OverlapCheck {
  fieldTypeId: string;
  days: number[];
  startTime: string;
  endTime: string;
  excludeId?: string;
}

@Injectable()
export class PricingService {
  constructor(private readonly prisma: PrismaService) {}

  async list(fieldTypeId?: string) {
    const rules = await this.prisma.pricingRule.findMany({
      where: fieldTypeId ? { fieldTypeId } : undefined,
      orderBy: [{ fieldTypeId: "asc" }, { startTime: "asc" }],
    });
    return rules.map((rule) => this.toResponse(rule));
  }

  async create(input: CreatePricingRuleInput) {
    await this.ensureTypeExists(input.fieldTypeId);
    await this.assertNoOverlap({ ...input });
    const created = await this.prisma.pricingRule.create({
      data: {
        fieldTypeId: input.fieldTypeId,
        days: input.days,
        startTime: input.startTime,
        endTime: input.endTime,
        pricePerSession: input.pricePerSession,
      },
    });
    return this.toResponse(created);
  }

  async update(id: string, input: UpdatePricingRuleInput) {
    await this.ensureExists(id);
    await this.ensureTypeExists(input.fieldTypeId);
    await this.assertNoOverlap({ ...input, excludeId: id });
    const updated = await this.prisma.pricingRule.update({
      where: { id },
      data: {
        fieldTypeId: input.fieldTypeId,
        days: input.days,
        startTime: input.startTime,
        endTime: input.endTime,
        pricePerSession: input.pricePerSession,
      },
    });
    return this.toResponse(updated);
  }

  async updateStatus(id: string, input: StatusUpdate) {
    const existing = await this.ensureExists(id);
    if (input.isActive && !existing.isActive) {
      await this.assertNoOverlap({
        fieldTypeId: existing.fieldTypeId,
        days: this.toDays(existing.days),
        startTime: existing.startTime,
        endTime: existing.endTime,
        excludeId: id,
      });
    }
    const updated = await this.prisma.pricingRule.update({
      where: { id },
      data: { isActive: input.isActive },
    });
    return this.toResponse(updated);
  }

  private async assertNoOverlap(check: OverlapCheck) {
    const candidates = await this.prisma.pricingRule.findMany({
      where: {
        fieldTypeId: check.fieldTypeId,
        isActive: true,
        ...(check.excludeId ? { id: { not: check.excludeId } } : {}),
      },
    });
    for (const candidate of candidates) {
      const candidateDays = this.toDays(candidate.days);
      if (!candidateDays.some((day) => check.days.includes(day))) {
        continue;
      }
      if (
        check.startTime < candidate.endTime &&
        candidate.startTime < check.endTime
      ) {
        throw new BadRequestException({
          code: "PRICING_RULE_OVERLAP",
          message:
            "Aturan tarif bertumpuk dengan aturan aktif lain pada tipe dan hari yang sama.",
        });
      }
    }
  }

  private toDays(value: unknown): number[] {
    return Array.isArray(value)
      ? value.filter((day): day is number => typeof day === "number")
      : [];
  }

  private toResponse<T extends { days: unknown }>(
    row: T,
  ): Omit<T, "days"> & { days: Weekday[] } {
    const { days, ...rest } = row;
    return { ...rest, days: this.toDays(days) as Weekday[] };
  }

  private async ensureExists(id: string) {
    const found = await this.prisma.pricingRule.findUnique({ where: { id } });
    if (!found) {
      throw new NotFoundException({
        code: "PRICING_RULE_NOT_FOUND",
        message: "Aturan tarif tidak ditemukan.",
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
