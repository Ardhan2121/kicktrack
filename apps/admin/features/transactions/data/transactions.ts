import {
  transactionsSchema,
  type Transaction,
} from "@repo/contracts/transactions";

import { getCustomers } from "@/features/customers/data/customers";

const transactions = transactionsSchema.parse(
  getCustomers().flatMap((customer) =>
    customer.transactions.map((transaction) => ({
      ...transaction,
      customer: {
        id: customer.id,
        name: customer.name,
        teamName: customer.teamName,
      },
    })),
  ),
);

export function getTransactions(): Transaction[] {
  return transactions.map((transaction) => ({
    ...transaction,
    customer: { ...transaction.customer },
  }));
}
