import { Badge } from "@repo/ui/components/badge";

import { PRICING_STATUS_LABELS } from "../constants/pricing-labels";

export function PricingStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge variant={isActive ? "outline" : "destructive"}>
      {isActive ? PRICING_STATUS_LABELS.active : PRICING_STATUS_LABELS.inactive}
    </Badge>
  );
}
