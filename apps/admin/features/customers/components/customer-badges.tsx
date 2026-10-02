import type { CustomerSegment } from "@repo/contracts/customers";
import { Badge } from "@repo/ui/components/badge";

const segmentLabels: Record<CustomerSegment, string> = {
  new: "Baru",
  active: "Aktif",
  loyal: "Loyal",
  passive: "Pasif",
};

export function CustomerSegmentBadge({
  segment,
}: {
  segment: CustomerSegment;
}) {
  return (
    <Badge variant={segment === "loyal" ? "default" : "secondary"}>
      {segmentLabels[segment]}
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
