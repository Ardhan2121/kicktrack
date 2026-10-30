import type {
  TransactionStatus,
  TransactionType,
} from "@repo/contracts/transactions";
import { Badge } from "@repo/ui/components/badge";
import { BadgeCheck, Ban } from "lucide-react";

import {
  TRANSACTION_STATUS_LABELS,
  TRANSACTION_TYPE_LABELS,
} from "@/lib/labels";

const TRANSACTION_STATUS_CLASSNAMES: Record<TransactionStatus, string> = {
  verified:
    "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  void: "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300",
};

export function TransactionTypeBadge({ type }: { type: TransactionType }) {
  return <Badge variant="outline">{TRANSACTION_TYPE_LABELS[type]}</Badge>;
}

export function TransactionStatusBadge({
  status,
}: {
  status: TransactionStatus;
}) {
  const icon =
    status === "verified" ? (
      <BadgeCheck aria-hidden />
    ) : (
      <Ban aria-hidden />
    );

  return (
    <Badge variant="outline" className={TRANSACTION_STATUS_CLASSNAMES[status]}>
      {icon}
      {TRANSACTION_STATUS_LABELS[status]}
    </Badge>
  );
}
