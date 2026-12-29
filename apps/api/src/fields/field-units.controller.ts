import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import {
  createFieldUnitSchema,
  fieldStatusUpdateSchema,
  updateFieldUnitSchema,
  type CreateFieldUnitInput,
  type FieldStatusUpdate,
  type UpdateFieldUnitInput,
} from "@repo/contracts/fields";

import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { FieldUnitsService } from "./field-units.service.js";

@Controller("field-units")
@Roles("owner")
export class FieldUnitsController {
  constructor(private readonly units: FieldUnitsService) {}

  @Get()
  list() {
    return this.units.list();
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(createFieldUnitSchema))
    body: CreateFieldUnitInput,
  ) {
    return this.units.create(body);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(updateFieldUnitSchema))
    body: UpdateFieldUnitInput,
  ) {
    return this.units.update(id, body);
  }

  @Patch(":id/status")
  updateStatus(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(fieldStatusUpdateSchema))
    body: FieldStatusUpdate,
  ) {
    return this.units.updateStatus(id, body);
  }
}
