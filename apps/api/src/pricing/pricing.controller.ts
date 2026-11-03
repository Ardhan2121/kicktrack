import {
  Body,
  Controller,
  Get,
  Param,
  Put,
} from "@nestjs/common";
import {
  upsertPricingSlotsSchema,
  type PricingData,
  type PricingSlot,
  type UpsertPricingSlotsInput,
} from "@repo/contracts/pricing";

import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { PricingService } from "./pricing.service.js";

@Controller("pricing-slots")
@Roles("owner")
export class PricingController {
  constructor(private readonly pricing: PricingService) {}

  @Get()
  async list(): Promise<PricingData> {
    const slots = await this.pricing.list();
    return { slots };
  }

  @Put(":fieldTypeId")
  async upsert(
    @Param("fieldTypeId") fieldTypeId: string,
    @Body(new ZodValidationPipe(upsertPricingSlotsSchema))
    body: UpsertPricingSlotsInput,
  ): Promise<{ slots: PricingSlot[] }> {
    const slots = await this.pricing.upsert(fieldTypeId, body);
    return { slots };
  }
}
