import { Module } from "@nestjs/common";
import { VenueSettingsController } from "./venue-settings.controller.js";
import { VenueSettingsService } from "./venue-settings.service.js";

@Module({
  controllers: [VenueSettingsController],
  providers: [VenueSettingsService],
})
export class VenueSettingsModule {}
