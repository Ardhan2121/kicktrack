import { Badge } from "@repo/ui/components/badge";

import { paymentStatusLabels, type PaymentStatus } from "../lib/payment-status";

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const variant =
    status === "overpaid"
      ? "destructive"
      : status === "paid"
        ? "outline"
        : "secondary";

  return <Badge variant={variant}>{paymentStatusLabels[status]}</Badge>;
}
