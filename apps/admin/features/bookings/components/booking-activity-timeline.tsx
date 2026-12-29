"use client";

import type { Booking } from "@repo/contracts/bookings";

import { useFormat } from "@/features/venue/hooks/use-venue-datetime";

type BookingHistoryItem = Booking["history"][number];

interface BookingActivityTimelineProps {
  items: BookingHistoryItem[];
}

export function BookingActivityTimeline({
  items,
}: BookingActivityTimelineProps) {
  const { formatDateTime } = useFormat();

  if (items.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        Belum ada aktivitas tercatat.
      </p>
    );
  }

  return (
    <ol className="border-border relative flex flex-col gap-5 border-s ps-4">
      {items.map((item, index) => (
        <li key={item.id} className="relative flex flex-col gap-0.5">
          <span
            aria-hidden
            className={`absolute -start-5 top-1 size-2 rounded-full ${
              index === 0 ? "bg-primary" : "bg-muted-foreground/30"
            }`}
          />
          <p className="text-sm font-medium">{item.title}</p>
          <p className="text-muted-foreground text-sm">{item.description}</p>
          <p className="text-muted-foreground text-xs">
            {item.actorName}, {formatDateTime(item.createdAt)}
          </p>
        </li>
      ))}
    </ol>
  );
}
