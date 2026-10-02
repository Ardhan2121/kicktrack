import type { ScheduleEntryStatus } from "@repo/contracts/schedule";
import { Badge } from "@repo/ui/components/badge";

const statusLabels: Record<ScheduleEntryStatus, string> = {
  booked: "Booked",
  "checked-in": "Check-in",
  completed: "Selesai",
  "no-show": "No-show",
};

export function BookingStatusBadge({
  status,
}: {
  status: ScheduleEntryStatus;
}) {
  return (
    <Badge variant={status === "no-show" ? "destructive" : "secondary"}>
      {statusLabels[status]}
    </Badge>
  );
}
