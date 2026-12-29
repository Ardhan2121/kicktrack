import { Injectable } from "@nestjs/common";
import type { UpdateVenueSettingsInput } from "@repo/contracts/venue";

import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class VenueSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async get() {
    const settings = await this.prisma.venueSettings.findFirst();
    if (!settings) {
      return this.prisma.venueSettings.create({ data: {} });
    }
    return settings;
  }

  async update(input: UpdateVenueSettingsInput) {
    const existing = await this.prisma.venueSettings.findFirst();
    const saved = existing
      ? await this.prisma.venueSettings.update({
          where: { id: existing.id },
          data: input,
        })
      : await this.prisma.venueSettings.create({ data: input });
    await this.pruneStalePricingSlots(input.operatingHours);
    return saved;
  }

  private async pruneStalePricingSlots(
    operatingHours: UpdateVenueSettingsInput["operatingHours"],
  ) {
    for (const hour of operatingHours) {
      await this.prisma.pricingSlot.deleteMany({
        where:
          hour.isOpen === false
            ? { day: hour.day }
            : {
                day: hour.day,
                OR: [
                  { startTime: { lt: hour.openTime } },
                  { startTime: { gte: hour.closeTime } },
                ],
              },
      });
    }
  }
}
