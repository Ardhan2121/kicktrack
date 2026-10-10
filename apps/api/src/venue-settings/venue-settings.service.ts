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
    if (!existing) {
      return this.prisma.venueSettings.create({ data: input });
    }
    return this.prisma.venueSettings.update({
      where: { id: existing.id },
      data: input,
    });
  }
}
