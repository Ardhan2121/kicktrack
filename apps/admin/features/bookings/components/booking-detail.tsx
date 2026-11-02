"use client";

import { useState } from "react";
import type { Booking } from "@repo/contracts/bookings";
import type { BookingStatusTransition } from "@repo/contracts/bookings/request";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import { toastApiError } from "@/lib/api/error-toast";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Separator } from "@repo/ui/components/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";
import { ArrowLeft, CircleCheck, LogIn, UserX, Wallet } from "lucide-react";
import Link from "next/link";

import { BookingStatusBadge } from "./booking-status-badge";
import { BookingPaymentSheet } from "./booking-payment-sheet";
import { BookingStatusDialog } from "./booking-status-dialog";
import { BookingSlotStrip } from "./booking-slot-strip";
import { BookingPaymentMeter } from "./booking-payment-meter";
import { BookingActivityTimeline } from "./booking-activity-timeline";
import { PaymentStatusBadge } from "./payment-status-badge";
import { useBooking } from "@/features/bookings/hooks/use-booking";
import { useBookingActions } from "@/features/bookings/hooks/use-booking-actions";
import { useFormat } from "@/features/venue/hooks/use-venue-datetime";
import {
  BOOKING_SOURCE_LABELS,
  BOOKING_STATUS_LABELS,
  TRANSACTION_STATUS_LABELS,
} from "@/lib/labels";
import {
  getNetPayments,
  getOutstanding,
  getPaymentStatus,
} from "../lib/payment-status";

interface BookingDetailProps {
  initialBooking: Booking;
}

export function BookingDetail({ initialBooking }: BookingDetailProps) {
  const { formatDate, formatDateTime } = useFormat();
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
  const canPay =
    outstanding > 0 &&
    (booking.status === "booked" || booking.status === "checked-in");
  const hasActions = canCheckIn || canComplete || canNoShow || canPay;
  const statusBlocked = outstanding > 0 && (canCheckIn || canComplete);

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

  const customerTeam =
    booking.customer.teamName || "Tanpa nama tim";

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <section className="flex flex-col gap-4">
        <Button variant="ghost" size="sm" asChild className="w-fit">
          <Link href="/schedule">
            <ArrowLeft data-icon="inline-start" />
            Kembali ke jadwal
          </Link>
        </Button>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-muted-foreground text-sm font-medium">
              {booking.code}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              {booking.customer.name}
            </h1>
            <p className="text-muted-foreground text-sm">{customerTeam}</p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <div className="flex flex-wrap gap-2">
              <BookingStatusBadge status={booking.status} />
              <PaymentStatusBadge status={getPaymentStatus(booking)} />
            </div>
            <p className="text-muted-foreground text-xs sm:text-right">
              {BOOKING_SOURCE_LABELS[booking.source]} · dibuat{" "}
              {formatDateTime(booking.createdAt)}
            </p>
          </div>
        </div>
        {hasActions && (
          <div className="flex flex-wrap gap-2">
            {canCheckIn && (
              <Button
                disabled={isStatusMutating}
                onClick={() => askStatus("checked-in")}
              >
                <LogIn data-icon="inline-start" />
                Masuk
              </Button>
            )}
            {canComplete && (
              <Button
                disabled={isStatusMutating}
                onClick={() => askStatus("completed")}
              >
                <CircleCheck data-icon="inline-start" />
                Selesaikan
              </Button>
            )}
            {canNoShow && (
              <Button
                variant="outline"
                disabled={isStatusMutating}
                onClick={() => askStatus("no-show")}
              >
                <UserX data-icon="inline-start" />
                Absen
              </Button>
            )}
            {canPay && (
              <Button
                variant="secondary"
                disabled={isPaymentMutating}
                onClick={() => setPaymentOpen(true)}
              >
                <Wallet data-icon="inline-start" />
                Catat pelunasan
              </Button>
            )}
          </div>
        )}
        {outstanding > 0 &&
          (statusBlocked ? (
            <p className="text-destructive text-sm">
              Sisa tagihan {formatCurrency(outstanding)}. Pelunasan penuh
              dibutuhkan untuk lanjut ke status berikutnya.
            </p>
          ) : (
            <p className="text-muted-foreground text-sm">
              Sisa tagihan {formatCurrency(outstanding)}.
            </p>
          ))}
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Jadwal bermain</CardTitle>
              <CardDescription>
                Tipe dan unit yang dijamin untuk booking ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="font-medium">{formatDate(booking.date)}</p>
                <p className="text-muted-foreground text-sm">
                  {booking.fieldType.name}, Lapangan {booking.fieldUnit.name}
                </p>
              </div>
              <BookingSlotStrip sessions={booking.sessions} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pembayaran</CardTitle>
              <CardDescription>
                Kwitansi yang tercatat untuk booking ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <BookingPaymentMeter
                totalPrice={booking.totalPrice}
                verified={verifiedPayments}
                outstanding={outstanding}
              />
              <Separator />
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
                        <Badge variant="outline">
                          {TRANSACTION_STATUS_LABELS[payment.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatCurrency(payment.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader>
              <CardTitle>Pelanggan</CardTitle>
              <CardDescription>
                Kontak untuk follow-up langsung.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-1 text-sm">
              <p>{customerTeam}</p>
              <a
                href={`tel:${booking.customer.phone}`}
                className="font-medium hover:underline"
              >
                {booking.customer.phone}
              </a>
              <p className="text-muted-foreground text-xs">
                Dibuat oleh {booking.createdBy}
              </p>
            </CardContent>
          </Card>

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
        </div>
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
