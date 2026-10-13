import { Controller, Get } from "@nestjs/common";
import type { Transaction } from "@repo/contracts/transactions";

import { Roles } from "../common/decorators/roles/roles.decorator.js";
import { TransactionsService } from "./transactions.service.js";

@Controller("transactions")
@Roles("owner", "employee")
export class TransactionsController {
  constructor(private readonly transactions: TransactionsService) {}

  @Get()
  list(): Promise<Transaction[]> {
    return this.transactions.list();
  }
}
