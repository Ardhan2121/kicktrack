import { Module } from "@nestjs/common";

import { AvailabilityController } from "./availability.controller.js";
import { AvailabilityService } from "./availability.service.js";
import { ScheduleController } from "./schedule.controller.js";
import { ScheduleService } from "./schedule.service.js";
import { BookingsController } from "./bookings.controller.js";
import { BookingsService } from "./bookings.service.js";
import { BookingsStatusService } from "./bookings-status.service.js";
import { BookingsAutoReleaseService } from "./bookings-auto-release.service.js";
import { BookingsAutoNoShowService } from "./bookings-auto-noshow.service.js";

@Module({
  controllers: [AvailabilityController, ScheduleController, BookingsController],
  providers: [AvailabilityService, ScheduleService, BookingsService, BookingsStatusService, BookingsAutoReleaseService, BookingsAutoNoShowService],
  exports: [AvailabilityService, ScheduleService],
})
export class BookingsModule {}
