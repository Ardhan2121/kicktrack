import type {
  TransactionStatus,
  TransactionType,
} from "@repo/contracts/transactions";
import { Badge } from "@repo/ui/components/badge";

import {
  TRANSACTION_STATUS_LABELS,
  TRANSACTION_TYPE_LABELS,
} from "../constants/transaction-labels";

export function TransactionTypeBadge({ type }: { type: TransactionType }) {
  return <Badge variant="outline">{TRANSACTION_TYPE_LABELS[type]}</Badge>;
}

export function TransactionStatusBadge({
  status,
}: {
  status: TransactionStatus;
}) {
  const variant = status === "void" ? "destructive" : "outline";

  return <Badge variant={variant}>{TRANSACTION_STATUS_LABELS[status]}</Badge>;
}
