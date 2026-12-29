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
  customerFormSchema,
  customerQuerySchema,
  customerStatusUpdateSchema,
  type CreateCustomerInput,
  type Customer,
  type CustomerQuery,
  type CustomerStatusUpdate,
  type UpdateCustomerInput,
} from "@repo/contracts/customers";

import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { CustomersService } from "./customers.service.js";

@Controller("customers")
@Roles("owner", "employee")
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get()
  list(
    @Query(new ZodValidationPipe(customerQuerySchema)) query: CustomerQuery,
  ): Promise<Customer[]> {
    return this.customers.list(query);
  }

  @Get(":id")
  get(@Param("id") id: string): Promise<Customer> {
    return this.customers.get(id);
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(customerFormSchema))
    body: CreateCustomerInput,
  ): Promise<Customer> {
    return this.customers.create(body);
  }

  @Patch(":id")
  @Roles("owner")
  update(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(customerFormSchema))
    body: UpdateCustomerInput,
  ): Promise<Customer> {
    return this.customers.update(id, body);
  }

  @Patch(":id/status")
  @Roles("owner")
  updateStatus(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(customerStatusUpdateSchema))
    body: CustomerStatusUpdate,
  ): Promise<Customer> {
    return this.customers.updateStatus(id, body);
  }
}
