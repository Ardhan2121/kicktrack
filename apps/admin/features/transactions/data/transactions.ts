import type { Transaction } from "@repo/contracts/transactions";

import { getCustomers } from "@/features/customers/data/customers";

// Mock sementara turunan mock customers. Hapus saat modul transaksi di-wire.
const transactions = (
  getCustomers().flatMap((customer) =>
    customer.transactions.map((transaction) => ({
      ...transaction,
      customer: {
        id: customer.id,
        name: customer.name,
        teamName: customer.teamName,
      },
    })),
  )
) as unknown as Transaction[];

export function getTransactions(): Transaction[] {
  return transactions.map((transaction) => ({
    ...transaction,
    customer: { ...transaction.customer },
  }));
}
