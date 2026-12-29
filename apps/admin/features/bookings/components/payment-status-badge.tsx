import { Badge } from "@repo/ui/components/badge";
import { CircleCheck, Clock, Flame, type LucideIcon } from "lucide-react";

import {
  PAYMENT_SETTLEMENT_LABELS,
  type PaymentSettlement,
} from "@/lib/labels";

const PAYMENT_SETTLEMENT_CONFIG: Record<
  PaymentSettlement,
  { icon: LucideIcon; className: string }
> = {
  paid: {
    icon: CircleCheck,
    className:
      "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  partially_paid: {
    icon: Clock,
    className:
      "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  written_off: {
    icon: Flame,
    className: "border-border bg-muted text-muted-foreground",
  },
};

export function PaymentStatusBadge({ status }: { status: PaymentSettlement }) {
  const config = PAYMENT_SETTLEMENT_CONFIG[status];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={config.className}>
      <Icon aria-hidden />
      {PAYMENT_SETTLEMENT_LABELS[status]}
    </Badge>
  );
}
