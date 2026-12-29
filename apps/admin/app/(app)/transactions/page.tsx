import { transactionsSchema } from "@repo/contracts/transactions";

import { TransactionsPage } from "@/features/transactions/components/transactions-page";
import { requestServer } from "@/lib/api/server";
import { requirePagePermission } from "@/lib/auth/page-guard";

export default async function TransactionsRoute() {
  await requirePagePermission("transactions.manage");
  const initialTransactions = await requestServer(
    "/transactions",
    transactionsSchema,
  );

  return <TransactionsPage initialTransactions={initialTransactions} />;
}
