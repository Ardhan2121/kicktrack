import type { ScheduleEntryStatus } from "@repo/contracts/schedule";
import { Badge } from "@repo/ui/components/badge";
import {
  Ban,
  CalendarClock,
  CircleCheck,
  LogIn,
  UserX,
  type LucideIcon,
} from "lucide-react";

import { BOOKING_STATUS_LABELS } from "@/lib/labels";

const BOOKING_STATUS_CONFIG: Record<
  ScheduleEntryStatus,
  { icon: LucideIcon; className: string }
> = {
  booked: {
    icon: CalendarClock,
    className:
      "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  "checked-in": {
    icon: LogIn,
    className:
      "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  completed: {
    icon: CircleCheck,
    className:
      "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  "no-show": {
    icon: UserX,
    className:
      "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300",
  },
  cancelled: {
    icon: Ban,
    className: "border-border bg-muted text-muted-foreground",
  },
};

export function BookingStatusBadge({
  status,
}: {
  status: ScheduleEntryStatus;
}) {
  const config = BOOKING_STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={config.className}>
      <Icon aria-hidden />
      {BOOKING_STATUS_LABELS[status]}
    </Badge>
  );
}
