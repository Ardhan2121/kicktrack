import { transactionsSchema } from "@repo/contracts/transactions";

import { TransactionsPage } from "@/features/transactions/components/transactions-page";
import { requestServer } from "@/lib/api/server";

export default async function TransactionsRoute() {
  const initialTransactions = await requestServer(
    "/transactions",
    transactionsSchema,
  );

  return <TransactionsPage initialTransactions={initialTransactions} />;
}
