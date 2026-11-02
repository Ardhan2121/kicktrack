"use client";

import type { Booking } from "@repo/contracts/bookings";
import type { BookingStatusTransition } from "@repo/contracts/bookings/request";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@repo/ui/components/alert";
import { Button } from "@repo/ui/components/button";
import {
  CircleAlert,
  CircleCheck,
  LogIn,
  UserX,
  Wallet,
} from "lucide-react";

import { CustomerAvatar } from "@/features/customers/components/customer-avatar";
import { useFormat } from "@/features/venue/hooks/use-venue-datetime";
import { formatCurrency } from "@/lib/utils";

import { getPaymentStatus } from "../lib/payment-status";
import { BookingStatusBadge } from "./booking-status-badge";
import { PaymentStatusBadge } from "./payment-status-badge";

interface BookingDetailHeaderProps {
  booking: Booking;
  outstanding: number;
  statusBlocked: boolean;
  hasActions: boolean;
  canCheckIn: boolean;
  canComplete: boolean;
  canNoShow: boolean;
  canPay: boolean;
  isStatusMutating: boolean;
  isPaymentMutating: boolean;
  onStatus: (next: BookingStatusTransition["status"]) => void;
  onPay: () => void;
}

export function BookingDetailHeader({
  booking,
  outstanding,
  statusBlocked,
  hasActions,
  canCheckIn,
  canComplete,
  canNoShow,
  canPay,
  isStatusMutating,
  isPaymentMutating,
  onStatus,
  onPay,
}: BookingDetailHeaderProps) {
  const { formatDateTime } = useFormat();
  const teamName = booking.customer.teamName || "Tanpa nama tim";

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <CustomerAvatar
            name={booking.customer.name}
            className="size-12 shrink-0 md:size-14"
          />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <h1 className="truncate text-2xl font-bold tracking-tight md:text-[28px] md:leading-8">
                {booking.customer.name}
              </h1>
              <BookingStatusBadge status={booking.status} />
              <PaymentStatusBadge status={getPaymentStatus(booking)} />
            </div>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-medium">
              <span>{teamName}</span>
              <span aria-hidden className="text-muted-foreground font-normal">
                ·
              </span>
              <span className="text-muted-foreground">{booking.code}</span>
            </p>
            <p className="text-muted-foreground text-xs">
              Dibuat {formatDateTime(booking.createdAt)}
            </p>
          </div>
        </div>
        {hasActions && (
          <div className="flex flex-wrap gap-2 lg:justify-end">
            {canCheckIn && (
              <Button
                disabled={isStatusMutating}
                onClick={() => onStatus("checked-in")}
              >
                <LogIn data-icon="inline-start" />
                Masuk
              </Button>
            )}
            {canComplete && (
              <Button
                disabled={isStatusMutating}
                onClick={() => onStatus("completed")}
              >
                <CircleCheck data-icon="inline-start" />
                Selesaikan
              </Button>
            )}
            {canNoShow && (
              <Button
                variant="outline"
                disabled={isStatusMutating}
                onClick={() => onStatus("no-show")}
              >
                <UserX data-icon="inline-start" />
                Absen
              </Button>
            )}
            {canPay && (
              <Button
                variant="secondary"
                disabled={isPaymentMutating}
                onClick={onPay}
              >
                <Wallet data-icon="inline-start" />
                Catat pelunasan
              </Button>
            )}
          </div>
        )}
      </div>
      {outstanding > 0 && (
        <Alert
          variant={statusBlocked ? "destructive" : "default"}
          className={statusBlocked ? undefined : "text-muted-foreground"}
        >
          {statusBlocked ? <CircleAlert aria-hidden /> : <Wallet aria-hidden />}
          <AlertTitle>Sisa tagihan {formatCurrency(outstanding)}</AlertTitle>
          <AlertDescription>
            {statusBlocked
              ? "Pelunasan penuh dibutuhkan untuk lanjut ke status berikutnya."
              : "Kwitansi yang tercatat belum melunasi total booking."}
          </AlertDescription>
        </Alert>
      )}
    </section>
  );
}
