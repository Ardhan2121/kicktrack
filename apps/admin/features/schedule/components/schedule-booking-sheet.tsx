"use client";

import type { ScheduleEntry } from "@repo/contracts/schedule";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@repo/ui/components/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/components/sheet";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { memo } from "react";

import { useFormat } from "@/features/venue/hooks/use-venue-datetime";
import { BookingStatusBadge } from "@/features/bookings/components/booking-status-badge";

interface ScheduleBookingSheetProps {
  entry?: ScheduleEntry;
  unitName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ScheduleBookingSheet = memo(function ScheduleBookingSheet({
  entry,
  unitName,
  open,
  onOpenChange,
}: ScheduleBookingSheetProps) {
  const { formatDate } = useFormat();
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{entry ? entry.code : "Booking"}</SheetTitle>
          <SheetDescription>
            Ringkasan booking pada slot yang dipilih.
          </SheetDescription>
        </SheetHeader>
        {entry ? (
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6">
            <div className="flex items-center justify-between gap-2">
              <p className="text-lg font-semibold">{entry.customerName}</p>
              <BookingStatusBadge status={entry.status} />
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Kode booking</dt>
                <dd className="font-medium">{entry.code}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Tanggal</dt>
                <dd className="font-medium">{formatDate(entry.date)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Jam</dt>
                <dd className="font-medium">
                  {entry.startTime}-{entry.endTime}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Lapangan</dt>
                <dd className="font-medium">{unitName ?? entry.fieldUnitId}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Total</dt>
                <dd className="font-medium">
                  {formatCurrency(entry.totalPrice)}
                </dd>
              </div>
            </dl>
          </div>
        ) : null}
        <div className="flex flex-col gap-2 p-6">
          {entry ? (
            <Button asChild>
              <Link href={`/bookings/${entry.bookingId}`}>
                Lihat detail booking
                <ArrowUpRight data-icon="inline-end" />
              </Link>
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Tutup
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
});
