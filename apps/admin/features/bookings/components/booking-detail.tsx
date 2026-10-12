"use client";

import type { Booking } from "@repo/contracts/bookings";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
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
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { BookingStatusBadge } from "./booking-status-badge";
import { useBooking } from "@/features/bookings/hooks/use-booking";
import { BOOKING_SOURCE_LABELS } from "../constants/booking-labels";

interface BookingDetailProps {
  initialBooking: Booking;
}

export function BookingDetail({ initialBooking }: BookingDetailProps) {
  const { booking: liveBooking } = useBooking(
    initialBooking.id,
    initialBooking,
  );
  const booking = liveBooking ?? initialBooking;
  const verifiedPayments = booking.payments
    .filter((payment) => payment.status === "verified")
    .reduce((total, payment) => total + payment.amount, 0);
  const outstanding = Math.max(booking.totalPrice - verifiedPayments, 0);
  const startTime = booking.sessions[0]?.startTime ?? "-";
  const endTime = booking.sessions.at(-1)?.endTime ?? "-";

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
              <CardTitle>Payment</CardTitle>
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
                          {payment.status === "verified"
                            ? "Verified"
                            : payment.status === "pending"
                              ? "Pending"
                              : "Void"}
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
                  {outstanding === 0 ? "Paid" : "Partially paid"}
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
    </div>
  );
}
