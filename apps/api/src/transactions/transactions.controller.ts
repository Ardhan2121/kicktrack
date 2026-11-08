import { Body, Controller, Get, HttpCode, Post } from "@nestjs/common";
import {
  addPaymentSchema,
  type AddPaymentRequest,
  type Transaction,
} from "@repo/contracts/transactions";

import { ActiveUser } from "../common/decorators/active-user/active-user.decorator.js";
import type { JwtPayload } from "../common/types/jwt-payload.js";
import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { TransactionsService } from "./transactions.service.js";

@Controller("transactions")
@Roles("owner", "employee")
export class TransactionsController {
  constructor(private readonly transactions: TransactionsService) {}

  @Get()
  list(): Promise<Transaction[]> {
    return this.transactions.list();
  }

  @Post()
  @HttpCode(201)
  addPayment(
    @Body(new ZodValidationPipe(addPaymentSchema)) dto: AddPaymentRequest,
    @ActiveUser() user: JwtPayload,
  ): Promise<Transaction> {
    return this.transactions.addPayment(
      dto.bookingId,
      dto.amount,
      user.sub,
      user.name,
    );
  }
}
