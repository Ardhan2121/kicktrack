import { Badge } from "@repo/ui/components/badge";

import { FIELD_STATUS_LABELS } from "../constants/field-labels";

export function FieldStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge variant={isActive ? "outline" : "destructive"}>
      {isActive ? FIELD_STATUS_LABELS.active : FIELD_STATUS_LABELS.inactive}
    </Badge>
  );
}
