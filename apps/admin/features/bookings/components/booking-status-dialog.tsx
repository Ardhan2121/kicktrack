"use client";

import type { Booking } from "@repo/contracts/bookings";
import type { BookingStatusTransition } from "@repo/contracts/bookings/request";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@repo/ui/components/alert-dialog";
import { formatCurrency } from "@/lib/utils";

import { BOOKING_STATUS_LABELS } from "../constants/booking-labels";
import { getNetPayments } from "../lib/payment-status";

interface BookingStatusDialogProps {
  booking: Booking;
  target: BookingStatusTransition["status"] | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
}

export function BookingStatusDialog({
  booking,
  target,
  open,
  onOpenChange,
  onConfirm,
}: BookingStatusDialogProps) {
  const net = getNetPayments(booking);
  const outstanding = Math.max(booking.totalPrice - net, 0);
  const needsPaid = target === "checked-in" || target === "completed";

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {target
              ? `Ubah ke ${BOOKING_STATUS_LABELS[target]}?`
              : "Ubah status?"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {target
              ? `Booking ${booking.code} dari ${BOOKING_STATUS_LABELS[booking.status]} menjadi ${BOOKING_STATUS_LABELS[target]}.`
              : `Booking ${booking.code}.`}
            {needsPaid && outstanding > 0
              ? ` Masih ada sisa ${formatCurrency(outstanding)}. Lunasi dulu sebelum lanjut.`
              : ""}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              void onConfirm();
            }}
          >
            Ya, lanjut
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
