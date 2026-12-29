import { Controller, Get, Query } from "@nestjs/common";
import {
  scheduleQuerySchema,
  type ScheduleData,
  type ScheduleQuery,
} from "@repo/contracts/schedule";

import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { ScheduleService } from "./schedule.service.js";

@Controller("schedule")
@Roles("owner", "employee")
export class ScheduleController {
  constructor(private readonly schedule: ScheduleService) {}

  @Get()
  list(
    @Query(new ZodValidationPipe(scheduleQuerySchema)) query: ScheduleQuery,
  ): Promise<ScheduleData> {
    return this.schedule.list(query);
  }
}
