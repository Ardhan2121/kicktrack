import { Controller, Get, Query } from "@nestjs/common";
import {
  availabilityQuerySchema,
  type AvailabilityQuery,
  type AvailabilityResponse,
} from "@repo/contracts/bookings";

import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { AvailabilityService } from "./availability.service.js";

@Controller("availability")
@Roles("owner", "employee")
export class AvailabilityController {
  constructor(private readonly availability: AvailabilityService) {}

  @Get()
  check(
    @Query(new ZodValidationPipe(availabilityQuerySchema))
    query: AvailabilityQuery,
  ): Promise<AvailabilityResponse> {
    return this.availability.getAvailability(query);
  }
}
