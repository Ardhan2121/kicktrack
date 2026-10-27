"use client";

import { useState } from "react";
import type { Booking } from "@repo/contracts/bookings";
import type { BookingStatusTransition } from "@repo/contracts/bookings/request";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import { toastApiError } from "@/lib/api/error-toast";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import { Alert, AlertDescription, AlertTitle } from "@repo/ui/components/alert";
import {
  Card,
  CardAction,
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
import { useBooking } from "@/features/bookings/hooks/use-booking";
import { useBookingActions } from "@/features/bookings/hooks/use-booking-actions";
import { useFormat } from "@/features/venue/hooks/use-venue-datetime";
import {
  BOOKING_SOURCE_LABELS,
  BOOKING_STATUS_LABELS,
  PAYMENT_SETTLEMENT_LABELS,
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
  const startTime = booking.sessions[0]?.startTime ?? "-";
  const endTime = booking.sessions.at(-1)?.endTime ?? "-";
  const canCheckIn = booking.status === "booked";
  const canComplete = booking.status === "checked-in";
  const canNoShow = booking.status === "booked";
  const canPay =
    outstanding > 0 &&
    (booking.status === "booked" || booking.status === "checked-in");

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

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <section className="flex flex-col gap-2">
        <Button variant="ghost" size="sm" asChild className="w-fit">
          <Link href="/schedule">
            <ArrowLeft data-icon="inline-start" />
            Kembali ke jadwal
          </Link>
        </Button>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-primary text-sm font-medium">{booking.code}</p>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Detail Booking
            </h1>
            <p className="text-muted-foreground text-sm">
              Dibuat oleh {booking.createdBy} ·{" "}
              {formatDateTime(booking.createdAt)}
            </p>
          </div>
          <BookingStatusBadge status={booking.status} />
        </div>
      </section>

      {(canCheckIn || canComplete || canNoShow || canPay) && (
        <Card>
          <CardHeader>
            <CardTitle>Aksi</CardTitle>
            <CardDescription>
              Kelola status dan pembayaran booking ini.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {outstanding > 0 ? (
              <Alert variant="destructive">
                <Wallet data-icon="inline-start" />
                <AlertTitle>Belum lunas</AlertTitle>
                <AlertDescription>
                  Sisa {formatCurrency(outstanding)}. Masuk dan selesai butuh
                  pelunasan penuh.
                </AlertDescription>
              </Alert>
            ) : (
              <Alert>
                <CircleCheck data-icon="inline-start" />
                <AlertTitle>Lunas</AlertTitle>
                <AlertDescription>
                  Pembayaran sudah penuh, status bisa dilanjutkan.
                </AlertDescription>
              </Alert>
            )}
            <div className="flex flex-col gap-2 sm:flex-row">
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
          </CardContent>
        </Card>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Jadwal bermain</CardTitle>
              <CardDescription>
                Rincian lapangan dan sesi yang dipesan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground text-sm">Tanggal</dt>
                  <dd className="font-medium">{formatDate(booking.date)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Waktu</dt>
                  <dd className="font-medium">
                    {startTime}-{endTime}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">
                    Tipe lapangan
                  </dt>
                  <dd className="font-medium">{booking.fieldType.name}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">Unit</dt>
                  <dd className="font-medium">
                    Lapangan {booking.fieldUnit.name}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rincian sesi</CardTitle>
              <CardDescription>
                Harga tersimpan untuk setiap sesi satu jam.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sesi</TableHead>
                    <TableHead>Waktu</TableHead>
                    <TableHead className="text-right">Harga</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {booking.sessions.map((session, index) => (
                    <TableRow key={session.startTime}>
                      <TableCell className="font-medium">
                        Sesi {index + 1}
                      </TableCell>
                      <TableCell>
                        {session.startTime}-{session.endTime}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(session.pricePerSession)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pembayaran</CardTitle>
              <CardDescription>
                Transaksi yang tercatat untuk booking ini.
              </CardDescription>
            </CardHeader>
            <CardContent>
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
                      <TableCell className="text-right">
                        {formatCurrency(payment.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Pelanggan</CardTitle>
              <CardDescription>
                {BOOKING_SOURCE_LABELS[booking.source]}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-1">
              <p className="font-medium">{booking.customer.name}</p>
              <p className="text-muted-foreground text-sm">
                {booking.customer.teamName || "Tanpa nama tim"}
              </p>
              <p className="text-muted-foreground text-sm">
                {booking.customer.phone}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ringkasan pembayaran</CardTitle>
              <CardAction>
                <Badge variant={outstanding === 0 ? "outline" : "secondary"}>
                  {PAYMENT_SETTLEMENT_LABELS[getPaymentStatus(booking)]}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <dl className="flex flex-col gap-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Total harga</dt>
                  <dd>{formatCurrency(booking.totalPrice)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">
                    Minimal DP {booking.minimumDownPaymentPercent}%
                  </dt>
                  <dd>{formatCurrency(booking.minimumDownPayment)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Pembayaran bersih</dt>
                  <dd>{formatCurrency(verifiedPayments)}</dd>
                </div>
              </dl>
              <Separator />
              <div className="flex items-center justify-between gap-3 font-medium">
                <span>Sisa tagihan</span>
                <span>{formatCurrency(outstanding)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Riwayat</CardTitle>
              <CardDescription>Aktivitas terbaru booking.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {booking.history.map((item) => (
                <div key={item.id} className="flex flex-col gap-1">
                  <p className="font-medium">{item.title}</p>
                  <p className="text-muted-foreground text-sm">
                    {item.description}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {item.actorName} · {formatDateTime(item.createdAt)}
                  </p>
                </div>
              ))}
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
