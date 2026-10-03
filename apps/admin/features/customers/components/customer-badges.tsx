import type { CustomerSegment } from "@repo/contracts/customers";
import { Badge } from "@repo/ui/components/badge";

import { CUSTOMER_SEGMENT_LABELS } from "../constants/customer-labels";

export function CustomerSegmentBadge({
  segment,
}: {
  segment: CustomerSegment;
}) {
  return (
    <Badge variant={segment === "loyal" ? "default" : "secondary"}>
      {CUSTOMER_SEGMENT_LABELS[segment]}
    </Badge>
  );
}

export function CustomerStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge variant={isActive ? "outline" : "destructive"}>
      {isActive ? "Aktif" : "Nonaktif"}
    </Badge>
  );
}
