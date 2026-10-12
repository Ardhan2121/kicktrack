import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import {
  createPricingRuleSchema,
  pricingStatusUpdateSchema,
  updatePricingRuleSchema,
  type CreatePricingRuleInput,
  type PricingData,
  type PricingStatusUpdate,
  type UpdatePricingRuleInput,
} from "@repo/contracts/pricing";

import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { PricingService } from "./pricing.service.js";

@Controller("pricing-rules")
@Roles("owner")
export class PricingController {
  constructor(private readonly pricing: PricingService) {}

  @Get()
  async list(@Query("typeId") typeId?: string): Promise<PricingData> {
    const rules = await this.pricing.list(typeId);
    return { rules };
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(createPricingRuleSchema))
    body: CreatePricingRuleInput,
  ) {
    return this.pricing.create(body);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(updatePricingRuleSchema))
    body: UpdatePricingRuleInput,
  ) {
    return this.pricing.update(id, body);
  }

  @Patch(":id/status")
  updateStatus(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(pricingStatusUpdateSchema))
    body: PricingStatusUpdate,
  ) {
    return this.pricing.updateStatus(id, body);
  }
}
