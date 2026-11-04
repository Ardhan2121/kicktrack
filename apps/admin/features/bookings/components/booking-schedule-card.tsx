"use client";

import type { Booking } from "@repo/contracts/bookings";
import { Badge } from "@repo/ui/components/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { CalendarDays, Layers, MapPin } from "lucide-react";

import { useFormat } from "@/features/venue/hooks/use-venue-datetime";

import { BookingSlotStrip } from "./booking-slot-strip";

interface BookingScheduleCardProps {
  booking: Booking;
}

function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function BookingScheduleCard({ booking }: BookingScheduleCardProps) {
  const { formatDate } = useFormat();
  const firstSession = booking.sessions.at(0) ?? {
    startTime: "--:--",
    endTime: "--:--",
    pricePerSession: 0,
  };
  const lastSession = booking.sessions.at(-1) ?? firstSession;
  // Booking yang dilepas (batal/absen) tinggal satu span gabungan.
  const spanHours = Math.max(
    0,
    Math.round(
      (toMinutes(lastSession.endTime) - toMinutes(firstSession.startTime)) / 60,
    ),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Jadwal bermain</CardTitle>
        <CardDescription>
          Tanggal, unit, dan slot yang dijamin untuk booking ini.
        </CardDescription>
        <CardAction>
          <Badge>{spanHours} jam main</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="bg-primary text-primary-foreground flex items-center gap-3 rounded-xl px-4 py-3">
          <CalendarDays className="size-5 shrink-0" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="truncate text-lg leading-none font-semibold tracking-tight">
              {formatDate(booking.date, "fullWeekday")}
            </p>
            <p className="text-sm tabular-nums">
              {firstSession.startTime}–{lastSession.endTime} · {spanHours} jam
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            <Layers data-icon="inline-start" />
            {booking.fieldType.name}
          </Badge>
          <Badge variant="secondary">
            <MapPin data-icon="inline-start" />
            {booking.fieldUnit.name}
          </Badge>
        </div>

        <div>
          <p className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
            Slot dipesan
          </p>
          <BookingSlotStrip sessions={booking.sessions} />
        </div>
      </CardContent>
    </Card>
  );
}
