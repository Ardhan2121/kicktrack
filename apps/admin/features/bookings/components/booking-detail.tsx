"use client";

import { useState } from "react";
import type { Booking } from "@repo/contracts/bookings";
import type { BookingStatusTransition } from "@repo/contracts/bookings/request";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import { toastApiError } from "@/lib/api/error-toast";
import { Button } from "@repo/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Separator } from "@repo/ui/components/separator";
import { StaggerItem } from "@/components/reveal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { TransactionStatusBadge } from "@/features/transactions/components/transaction-badges";
import { useBooking } from "@/features/bookings/hooks/use-booking";
import { useBookingActions } from "@/features/bookings/hooks/use-booking-actions";
import { useFormat } from "@/features/venue/hooks/use-venue-datetime";
import { BOOKING_STATUS_LABELS } from "@/lib/labels";
import {
  getNetPayments,
  getOutstanding,
  isReleasedStatus,
} from "../lib/payment-status";

import { BookingActivityTimeline } from "./booking-activity-timeline";
import { BookingContactCard } from "./booking-contact-card";
import { BookingDetailHeader } from "./booking-detail-header";
import { BookingPaymentMeter } from "./booking-payment-meter";
import { BookingPaymentSheet } from "./booking-payment-sheet";
import { BookingPaymentStats } from "./booking-payment-stats";
import { BookingScheduleCard } from "./booking-schedule-card";
import { BookingStatusDialog } from "./booking-status-dialog";

interface BookingDetailProps {
  initialBooking: Booking;
}

export function BookingDetail({ initialBooking }: BookingDetailProps) {
  const { formatDateTime } = useFormat();
  const { booking: liveBooking, mutate } = useBooking(
    initialBooking.id,
    initialBooking,
  );
  const { changeStatus, addPayment, isStatusMutating, isPaymentMutating } =
    useBookingActions();
  const [target, setTarget] = useState<
    BookingStatusTransition["status"] | null
  >(null);
  const [statusOpen, setStatusOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const booking = liveBooking ?? initialBooking;
  const verifiedPayments = getNetPayments(booking);
  const outstanding = getOutstanding(booking);
  const canCheckIn = booking.status === "booked";
  const canComplete = booking.status === "checked-in";
  const canNoShow = booking.status === "booked";
  const canCancel = booking.status === "booked";
  const canPay =
    outstanding > 0 &&
    (booking.status === "booked" || booking.status === "checked-in");
  const hasActions = canCheckIn || canComplete || canNoShow || canCancel || canPay;
  const statusBlocked = outstanding > 0 && (canCheckIn || canComplete);
  const released = isReleasedStatus(booking.status);

  function askStatus(next: BookingStatusTransition["status"]) {
    setTarget(next);
    setStatusOpen(true);
  }

  async function confirmStatus() {
    if (!target) return;
    try {
      const updated = await changeStatus(booking.id, target);
      await mutate(updated, false);
      toast.success(`Status jadi ${BOOKING_STATUS_LABELS[updated.status]}.`);
      setStatusOpen(false);
      setTarget(null);
    } catch (error) {
      toastApiError(error, {
        useServerMessage: [
          "OUTSTANDING_PAYMENT_REQUIRED",
          "PAYMENT_EXCEEDS_TOTAL",
          "BOOKING_NOT_TODAY",
          "SESSION_NOT_STARTED",
        ],
        fallbackMessage: "Gagal ubah status. Silakan coba lagi.",
      });
    }
  }

  async function confirmPayment(amount: number) {
    try {
      await addPayment(booking.id, amount);
      const refreshed = await mutate();
      toast.success(
        `Bayar ${formatCurrency(amount)} tercatat. Sisa ${formatCurrency(
          getOutstanding(refreshed ?? booking),
        )}.`,
      );
    } catch (error) {
      toastApiError(error, {
        useServerMessage: ["PAYMENT_EXCEEDS_TOTAL"],
        fallbackMessage: "Gagal catat bayar. Silakan coba lagi.",
      });
      throw error;
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <StaggerItem delay={0.05} className="flex flex-col gap-4">
        <Button variant="ghost" size="sm" asChild className="w-fit">
          <Link href="/schedule">
            <ArrowLeft data-icon="inline-start" />
            Kembali ke jadwal
          </Link>
        </Button>
        <BookingDetailHeader
          booking={booking}
          outstanding={outstanding}
          statusBlocked={statusBlocked}
          hasActions={hasActions}
          canCheckIn={canCheckIn}
          canComplete={canComplete}
          canNoShow={canNoShow}
          canCancel={canCancel}
          canPay={canPay}
          isStatusMutating={isStatusMutating}
          isPaymentMutating={isPaymentMutating}
          onStatus={askStatus}
          onPay={() => setPaymentOpen(true)}
        />
      </StaggerItem>

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <StaggerItem delay={0.17} className="flex flex-col gap-5 lg:col-span-2">
          <BookingScheduleCard booking={booking} />

          <Card>
            <CardHeader>
              <CardTitle>Pembayaran</CardTitle>
              <CardDescription>
                Kwitansi yang tercatat untuk booking ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <BookingPaymentStats
                total={booking.totalPrice}
                verified={verifiedPayments}
                outstanding={outstanding}
                minimumDownPayment={booking.minimumDownPayment}
                released={released}
              />
              <BookingPaymentMeter
                totalPrice={booking.totalPrice}
                verified={verifiedPayments}
                outstanding={outstanding}
                released={released}
              />
              <Separator />
              {booking.payments.length === 0 ? (
                <p className="text-muted-foreground flex items-center justify-center rounded-md border border-dashed py-6 text-sm">
                  Belum ada kwitansi tercatat untuk booking ini.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kwitansi</TableHead>
                      <TableHead>Waktu</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Nominal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {booking.payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell className="font-medium">
                          {payment.receiptNumber}
                        </TableCell>
                        <TableCell>{formatDateTime(payment.createdAt)}</TableCell>
                        <TableCell>
                          <TransactionStatusBadge status={payment.status} />
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrency(payment.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </StaggerItem>

        <StaggerItem delay={0.29} className="flex flex-col gap-5">
          <BookingContactCard booking={booking} />

          <Card>
            <CardHeader>
              <CardTitle>Aktivitas</CardTitle>
              <CardDescription>
                Kejadian terbaru ditampilkan paling atas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BookingActivityTimeline items={booking.history} />
            </CardContent>
          </Card>
        </StaggerItem>
      </div>

      <BookingStatusDialog
        booking={booking}
        target={target}
        open={statusOpen}
        onOpenChange={setStatusOpen}
        onConfirm={confirmStatus}
      />
      <BookingPaymentSheet
        booking={booking}
        outstanding={outstanding}
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        onSave={confirmPayment}
      />
    </div>
  );
}
