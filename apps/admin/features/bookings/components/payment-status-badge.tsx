import { Badge } from "@repo/ui/components/badge";

import {
  PAYMENT_SETTLEMENT_LABELS,
  type PaymentSettlement,
} from "@/lib/labels";

export function PaymentStatusBadge({ status }: { status: PaymentSettlement }) {
  const variant = status === "paid" ? "outline" : "secondary";

  return (
    <Badge variant={variant}>{PAYMENT_SETTLEMENT_LABELS[status]}</Badge>
  );
}
