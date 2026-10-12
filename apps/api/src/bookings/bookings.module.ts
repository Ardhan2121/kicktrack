import { Module } from "@nestjs/common";

import { AvailabilityController } from "./availability.controller.js";
import { AvailabilityService } from "./availability.service.js";
import { ScheduleController } from "./schedule.controller.js";
import { ScheduleService } from "./schedule.service.js";
import { BookingsController } from "./bookings.controller.js";
import { BookingsService } from "./bookings.service.js";

@Module({
  controllers: [AvailabilityController, ScheduleController, BookingsController],
  providers: [AvailabilityService, ScheduleService, BookingsService],
  exports: [AvailabilityService, ScheduleService],
})
export class BookingsModule {}
