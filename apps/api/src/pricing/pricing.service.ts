import { Injectable, NotFoundException } from "@nestjs/common";
import type {
  PricingSlot,
  UpsertPricingSlotsInput,
} from "@repo/contracts/pricing";
import type { Weekday } from "@repo/contracts/shared/weekday";
import type { VenueOperatingHour } from "@repo/contracts/venue";
import { weekdayLabels } from "@repo/contracts/weekdays";

import { PrismaService } from "../prisma/prisma.service.js";

function toWeekday(day: number): Weekday {
  return (day >= 1 && day <= 7 ? day : 1) as Weekday;
}

@Injectable()
export class PricingService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<PricingSlot[]> {
    const slots = await this.prisma.pricingSlot.findMany({
      orderBy: [
        { fieldTypeId: "asc" },
        { day: "asc" },
        { startTime: "asc" },
      ],
    });
    return slots.map((slot) => ({
      id: slot.id,
      fieldTypeId: slot.fieldTypeId,
      day: toWeekday(slot.day),
      startTime: slot.startTime,
      pricePerSession: slot.pricePerSession,
    }));
  }

  async upsert(
    fieldTypeId: string,
    input: UpsertPricingSlotsInput,
  ): Promise<PricingSlot[]> {
    await this.ensureTypeExists(fieldTypeId);
    await this.assertWithinOperatingHours(input.slots);
    await this.prisma.$transaction(async (tx) => {
      for (const slot of input.slots) {
        await tx.pricingSlot.upsert({
          where: {
            fieldTypeId_day_startTime: {
              fieldTypeId,
              day: slot.day,
              startTime: slot.startTime,
            },
          },
          create: {
            fieldTypeId,
            day: slot.day,
            startTime: slot.startTime,
            pricePerSession: slot.pricePerSession,
          },
          update: { pricePerSession: slot.pricePerSession },
        });
      }
    });
    const inserted = await this.prisma.pricingSlot.findMany({
      where: {
        fieldTypeId,
        OR: input.slots.map((slot) => ({
          day: slot.day,
          startTime: slot.startTime,
        })),
      },
      orderBy: [{ day: "asc" }, { startTime: "asc" }],
    });
    return inserted.map((slot) => ({
      id: slot.id,
      fieldTypeId: slot.fieldTypeId,
      day: toWeekday(slot.day),
      startTime: slot.startTime,
      pricePerSession: slot.pricePerSession,
    }));
  }

  private async assertWithinOperatingHours(
    slots: UpsertPricingSlotsInput["slots"],
  ) {
    if (slots.length === 0) return;
    const settings = await this.prisma.venueSettings.findFirst();
    const hours = this.toOperatingHours(settings?.operatingHours);
    for (const slot of slots) {
      const hour = hours.find((entry) => entry.day === slot.day);
      const outside =
        !hour ||
        !hour.isOpen ||
        slot.startTime < hour.openTime ||
        slot.startTime >= hour.closeTime;
      if (outside) {
        throw new NotFoundException({
          code: "PRICING_SLOTS_INVALID",
          message: `Tarif ${weekdayLabels[toWeekday(slot.day)].short} pukul ${slot.startTime.replace(":", ".")} berada di luar jam operasional venue.`,
        });
      }
    }
  }

  private toOperatingHours(value: unknown): VenueOperatingHour[] {
    return Array.isArray(value)
      ? (value as VenueOperatingHour[]).filter(
          (hour) =>
            hour &&
            typeof hour.day === "number" &&
            typeof hour.isOpen === "boolean" &&
            typeof hour.openTime === "string" &&
            typeof hour.closeTime === "string",
        )
      : [];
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
