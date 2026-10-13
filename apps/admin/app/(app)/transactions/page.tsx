import type { Transaction } from "@repo/contracts/transactions";

import { requestServer } from "@/lib/api/server";
import { TransactionsPage } from "@/features/transactions/components/transactions-page";
import { getTransactions } from "@/features/transactions/data/transactions";

export default async function TransactionsRoute() {
  let initialTransactions = getTransactions();
  try {
    initialTransactions = await requestServer<Transaction[]>("/transactions");
  } catch {
    // Fallback mock saat API mati; dibersihkan di Fase 6.
  }

  return <TransactionsPage initialTransactions={initialTransactions} />;
}
