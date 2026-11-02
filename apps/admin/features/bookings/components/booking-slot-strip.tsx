import type { Booking } from "@repo/contracts/bookings";

import { formatCurrency } from "@/lib/utils";

type BookingSession = Booking["sessions"][number];

interface BookingSlotStripProps {
  sessions: BookingSession[];
}

export function BookingSlotStrip({ sessions }: BookingSlotStripProps) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Slot yang dipesan per jam">
      {sessions.map((session) => (
        <li
          key={session.startTime}
          className="bg-muted/50 flex min-w-16 flex-col items-center gap-0.5 rounded-md border px-3 py-2"
        >
          <span className="text-sm font-medium tabular-nums">
            {session.startTime}
          </span>
          <span className="text-muted-foreground text-xs tabular-nums">
            {formatCurrency(session.pricePerSession)}
          </span>
        </li>
      ))}
    </ul>
  );
}
