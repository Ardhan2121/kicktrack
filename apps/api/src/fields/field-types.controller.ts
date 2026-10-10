import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import {
  createFieldTypeSchema,
  fieldStatusUpdateSchema,
  updateFieldTypeSchema,
  type CreateFieldTypeInput,
  type FieldStatusUpdate,
  type UpdateFieldTypeInput,
} from "@repo/contracts/fields";

import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { FieldTypesService } from "./field-types.service.js";

@Controller("field-types")
@Roles("owner")
export class FieldTypesController {
  constructor(private readonly types: FieldTypesService) {}

  @Get()
  list() {
    return this.types.list();
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(createFieldTypeSchema))
    body: CreateFieldTypeInput,
  ) {
    return this.types.create(body);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(updateFieldTypeSchema))
    body: UpdateFieldTypeInput,
  ) {
    return this.types.update(id, body);
  }

  @Patch(":id/status")
  updateStatus(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(fieldStatusUpdateSchema))
    body: FieldStatusUpdate,
  ) {
    return this.types.updateStatus(id, body);
  }
}
