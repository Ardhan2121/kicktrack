import type { CustomerBooking, CustomerSegment } from "@repo/contracts/customers";
import { Badge } from "@repo/ui/components/badge";
import { cn } from "@/lib/utils";
import { Crown, MoonStar, Sparkles, Zap, type LucideIcon } from "lucide-react";

import { BOOKING_STATUS_LABELS } from "@/features/bookings/constants/booking-labels";
import { CUSTOMER_SEGMENT_LABELS } from "../constants/customer-labels";

const CUSTOMER_SEGMENT_CONFIG: Record<
  CustomerSegment,
  { icon: LucideIcon; className: string }
> = {
  loyal: {
    icon: Crown,
    className:
      "relative border-amber-400/60 bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 font-semibold text-amber-950 shadow-sm shadow-amber-400/50 dark:border-amber-300/30 dark:from-amber-400/25 dark:via-yellow-500/25 dark:to-amber-600/25 dark:text-amber-200 dark:shadow-none",
  },
  active: {
    icon: Zap,
    className:
      "border-emerald-500/40 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-700 dark:text-emerald-300",
  },
  new: {
    icon: Sparkles,
    className:
      "border-sky-500/30 bg-gradient-to-r from-sky-500/15 to-blue-500/15 text-sky-700 dark:text-sky-300",
  },
  passive: {
    icon: MoonStar,
    className: "border-dashed bg-muted text-muted-foreground",
  },
};

export const CUSTOMER_SEGMENT_ICONS: Record<CustomerSegment, LucideIcon> = {
  new: CUSTOMER_SEGMENT_CONFIG.new.icon,
  active: CUSTOMER_SEGMENT_CONFIG.active.icon,
  loyal: CUSTOMER_SEGMENT_CONFIG.loyal.icon,
  passive: CUSTOMER_SEGMENT_CONFIG.passive.icon,
};

export function CustomerSegmentBadge({
  segment,
}: {
  segment: CustomerSegment;
}) {
  const config = CUSTOMER_SEGMENT_CONFIG[segment];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={cn(config.className)}>
      <Icon aria-hidden />
      {CUSTOMER_SEGMENT_LABELS[segment]}
      {segment === "loyal" && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-0 transition-all duration-700 ease-out group-hover/badge:translate-x-[300%] group-hover/badge:opacity-100 dark:via-white/30"
        />
      )}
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

export function CustomerBookingBadge({
  status,
}: {
  status: CustomerBooking["status"];
}) {
  return (
    <Badge variant={status === "completed" ? "default" : "secondary"}>
      {BOOKING_STATUS_LABELS[status]}
    </Badge>
  );
}
