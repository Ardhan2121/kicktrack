import { Badge } from "@repo/ui/components/badge";

import { ENTITY_STATUS_LABELS } from "@/lib/labels";

export function PricingStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge variant={isActive ? "outline" : "destructive"}>
      {isActive
        ? ENTITY_STATUS_LABELS.active
        : ENTITY_STATUS_LABELS.inactive}
    </Badge>
  );
}
