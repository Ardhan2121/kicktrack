import { Controller, Get } from "@nestjs/common";

import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { FieldTypesService } from "./field-types.service.js";
import { FieldUnitsService } from "./field-units.service.js";

@Controller("fields")
@Roles("owner", "employee")
export class FieldsController {
  constructor(
    private readonly types: FieldTypesService,
    private readonly units: FieldUnitsService,
  ) {}

  @Get()
  async overview() {
    const [types, units] = await Promise.all([
      this.types.list(),
      this.units.list(),
    ]);
    return { types, units };
  }
}
