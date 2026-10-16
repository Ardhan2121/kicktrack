import type { Transaction } from "@repo/contracts/transactions";

import { requestServer } from "@/lib/api/server";
import { TransactionsPage } from "@/features/transactions/components/transactions-page";

export default async function TransactionsRoute() {
  const initialTransactions = await requestServer<Transaction[]>("/transactions");

  return <TransactionsPage initialTransactions={initialTransactions} />;
}
