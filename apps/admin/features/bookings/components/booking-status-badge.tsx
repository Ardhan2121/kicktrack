import type { ScheduleEntryStatus } from "@repo/contracts/schedule";
import { Badge } from "@repo/ui/components/badge";

import { BOOKING_STATUS_LABELS } from "../constants/booking-labels";

export function BookingStatusBadge({
  status,
}: {
  status: ScheduleEntryStatus;
}) {
  return (
    <Badge variant={status === "no-show" ? "destructive" : "secondary"}>
      {BOOKING_STATUS_LABELS[status]}
    </Badge>
  );
}
