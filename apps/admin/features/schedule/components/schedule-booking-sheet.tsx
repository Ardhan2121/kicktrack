"use client";

import type { ScheduleEntry } from "@repo/contracts/schedule";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/components/sheet";

import { BOOKING_STATUS_LABELS } from "@/features/bookings/constants/booking-labels";
import { useFormat } from "@/features/venue/hooks/use-venue-datetime";

interface ScheduleBookingSheetProps {
  entry?: ScheduleEntry;
  unitName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ScheduleBookingSheet({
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
              <Badge>{BOOKING_STATUS_LABELS[entry.status]}</Badge>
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
            <p className="text-muted-foreground text-sm">
              Detail booking lengkap akan tersedia di halaman Detail Booking.
            </p>
          </div>
        ) : null}
        <div className="flex flex-col gap-2 p-6">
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
}
