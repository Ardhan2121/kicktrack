import type {
  TransactionStatus,
  TransactionType,
} from "@repo/contracts/transactions";
import { Badge } from "@repo/ui/components/badge";

const transactionTypeLabels: Record<TransactionType, string> = {
  payment: "Payment",
  refund: "Refund",
};

const transactionStatusLabels: Record<TransactionStatus, string> = {
  pending: "Pending",
  verified: "Verified",
  void: "Void",
};

export function TransactionTypeBadge({ type }: { type: TransactionType }) {
  return (
    <Badge variant={type === "payment" ? "outline" : "secondary"}>
      {transactionTypeLabels[type]}
    </Badge>
  );
}

export function TransactionStatusBadge({
  status,
}: {
  status: TransactionStatus;
}) {
  const variant =
    status === "void"
      ? "destructive"
      : status === "verified"
        ? "outline"
        : "secondary";

  return <Badge variant={variant}>{transactionStatusLabels[status]}</Badge>;
}
