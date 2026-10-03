import { Badge } from "@repo/ui/components/badge";

import { EMPLOYEE_STATUS_LABELS } from "../constants/employee-labels";

export function EmployeeStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge variant={isActive ? "outline" : "destructive"}>
      {isActive
        ? EMPLOYEE_STATUS_LABELS.active
        : EMPLOYEE_STATUS_LABELS.inactive}
    </Badge>
  );
}
