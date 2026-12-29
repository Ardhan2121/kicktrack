import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import {
  createEmployeeSchema,
  employeeStatusUpdateSchema,
  updateEmployeeSchema,
  type CreateEmployeeInput,
  type Employee,
  type EmployeeStatusUpdate,
  type UpdateEmployeeInput,
} from "@repo/contracts/employees";

import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { EmployeesService } from "./employees.service.js";

@Controller("employees")
@Roles("owner")
export class EmployeesController {
  constructor(private readonly employees: EmployeesService) {}

  @Get()
  list(): Promise<Employee[]> {
    return this.employees.list();
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(createEmployeeSchema))
    body: CreateEmployeeInput,
  ): Promise<Employee> {
    return this.employees.create(body);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(updateEmployeeSchema))
    body: UpdateEmployeeInput,
  ): Promise<Employee> {
    return this.employees.update(id, body);
  }

  @Patch(":id/status")
  updateStatus(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(employeeStatusUpdateSchema))
    body: EmployeeStatusUpdate,
  ): Promise<Employee> {
    return this.employees.updateStatus(id, body);
  }
}
