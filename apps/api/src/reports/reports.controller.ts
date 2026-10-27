import {
  Controller,
  Get,
  Query,
} from "@nestjs/common";
import type { ReportQuery, ReportResponse } from "@repo/contracts/reports";
import { reportQuerySchema } from "@repo/contracts/reports";

import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { ReportsService } from "./reports.service.js";

@Controller("reports")
@Roles("owner", "employee")
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get()
  get(
    @Query(new ZodValidationPipe(reportQuerySchema)) query: ReportQuery,
  ): Promise<ReportResponse> {
    return this.reports.get(query);
  }
}
