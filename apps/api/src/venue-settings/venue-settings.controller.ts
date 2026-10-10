import { Body, Controller, Get, Patch } from "@nestjs/common";
import {
  updateVenueSettingsSchema,
  type UpdateVenueSettingsInput,
} from "@repo/contracts/venue";

import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { VenueSettingsService } from "./venue-settings.service.js";

@Controller("venue-settings")
@Roles("owner")
export class VenueSettingsController {
  constructor(private readonly settings: VenueSettingsService) {}

  @Get()
  get() {
    return this.settings.get();
  }

  @Patch()
  update(
    @Body(new ZodValidationPipe(updateVenueSettingsSchema))
    body: UpdateVenueSettingsInput,
  ) {
    return this.settings.update(body);
  }
}
