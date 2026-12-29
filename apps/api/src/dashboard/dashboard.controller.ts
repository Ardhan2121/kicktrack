import { Controller, Get, Query } from "@nestjs/common";
import type { DashboardQuery, DashboardResponse } from "@repo/contracts/dashboard";
import { dashboardQuerySchema } from "@repo/contracts/dashboard";

import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { DashboardService } from "./dashboard.service.js";

@Controller("dashboard")
@Roles("owner", "employee")
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get()
  get(
    @Query(new ZodValidationPipe(dashboardQuerySchema))
    query: DashboardQuery,
  ): Promise<DashboardResponse> {
    return this.dashboard.get(query);
  }
}
