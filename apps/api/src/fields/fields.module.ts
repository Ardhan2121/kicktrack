import { Module } from "@nestjs/common";

import { FieldsController } from "./fields.controller.js";
import { FieldTypesController } from "./field-types.controller.js";
import { FieldTypesService } from "./field-types.service.js";
import { FieldUnitsController } from "./field-units.controller.js";
import { FieldUnitsService } from "./field-units.service.js";

@Module({
  controllers: [FieldsController, FieldTypesController, FieldUnitsController],
  providers: [FieldTypesService, FieldUnitsService],
})
export class FieldsModule {}
