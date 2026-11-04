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

import { BOOKING_STATUS_LABELS } from "@/lib/labels";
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
  const releasesSlot = target === "cancelled" || target === "no-show";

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
            {target === "cancelled" && net > 0
              ? ` Slot langsung dilepas dan DP ${formatCurrency(net)} tidak dikembalikan.`
              : ""}
            {target === "no-show"
              ? " DP terhangus dan slot dilepas."
              : ""}
            {needsPaid && outstanding > 0
              ? ` Masih ada sisa ${formatCurrency(outstanding)}. Lunasi dulu sebelum lanjut.`
              : ""}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            {releasesSlot ? "Jangan" : "Batal"}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              void onConfirm();
            }}
          >
            {releasesSlot ? "Ya, " + BOOKING_STATUS_LABELS[target] : "Ya, lanjut"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
