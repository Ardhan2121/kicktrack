import type { Booking } from "@repo/contracts/bookings";

import { cn, formatCurrency } from "@/lib/utils";

type BookingSession = Booking["sessions"][number];

interface BookingSlotStripProps {
  sessions: BookingSession[];
}

function SlotCell({ session }: { session: BookingSession }) {
  return (
    <div className="bg-muted flex flex-col gap-1 px-4 py-3">
      <span className="tabular-nums text-sm font-semibold">
        {session.startTime}–{session.endTime}
      </span>
      <span className="text-muted-foreground text-xs tabular-nums">
        {formatCurrency(session.pricePerSession)}/jam
      </span>
    </div>
  );
}

export function BookingSlotStrip({ sessions }: BookingSlotStripProps) {
  return (
    <div
      className={cn(
        "ring-foreground/5 grid gap-px overflow-hidden rounded-xl bg-border ring-1",
        sessions.length > 1 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1",
      )}
      aria-label="Slot yang dipesan per jam"
    >
      {sessions.map((session) => (
        <SlotCell key={session.startTime} session={session} />
      ))}
    </div>
  );
}
