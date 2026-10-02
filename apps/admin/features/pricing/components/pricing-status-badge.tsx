import { Badge } from "@repo/ui/components/badge";

export function PricingStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge variant={isActive ? "outline" : "destructive"}>
      {isActive ? "Aktif" : "Nonaktif"}
    </Badge>
  );
}
