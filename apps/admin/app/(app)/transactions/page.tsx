import { TransactionsPage } from "@/features/transactions/components/transactions-page";
import { getTransactions } from "@/features/transactions/data/transactions";

export default function TransactionsRoute() {
  return <TransactionsPage transactions={getTransactions()} />;
}
