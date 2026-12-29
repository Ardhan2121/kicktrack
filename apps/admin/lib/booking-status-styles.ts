import type { ScheduleEntryStatus } from "@repo/contracts/schedule";

export const BOOKING_STATUS_BLOCK_STYLES: Record<ScheduleEntryStatus, string> =
  {
    booked: "bg-sky-600 text-white hover:bg-sky-600/90",
    "checked-in": "bg-emerald-600 text-white hover:bg-emerald-600/90",
    completed: "bg-muted text-muted-foreground hover:bg-muted/80",
    "no-show": "bg-destructive/15 text-destructive hover:bg-destructive/25",
    cancelled: "bg-muted text-muted-foreground line-through hover:bg-muted/80",
  };

export const BOOKING_STATUS_DOT_STYLES: Record<ScheduleEntryStatus, string> = {
  booked: "bg-sky-600",
  "checked-in": "bg-emerald-600",
  completed: "bg-muted-foreground/40",
  "no-show": "bg-destructive/60",
  cancelled: "bg-muted-foreground/60",
};

export const BOOKING_STATUS_KEYS = Object.keys(
  BOOKING_STATUS_BLOCK_STYLES,
) as ScheduleEntryStatus[];
