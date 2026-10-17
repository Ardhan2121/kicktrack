import type { Transaction } from "@repo/contracts/transactions";

import { TransactionsPage } from "@/features/transactions/components/transactions-page";
import { requestServer } from "@/lib/api/server";

export default async function TransactionsRoute() {
  const initialTransactions =
    await requestServer<Transaction[]>("/transactions");

  return <TransactionsPage initialTransactions={initialTransactions} />;
}
