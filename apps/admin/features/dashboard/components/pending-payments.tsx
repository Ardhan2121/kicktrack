"use client";

import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@repo/ui/components/empty";
import { BadgeCheck } from "lucide-react";
import type { DashboardPendingRow } from "@repo/contracts/dashboard";

import { formatCurrency } from "@/lib/utils";

function scheduleLabel(row: DashboardPendingRow): string {
  return `${row.start.replace(":", ".")} · ${row.unitName}`;
}

interface PendingPaymentsProps {
  rows: DashboardPendingRow[];
}

export function PendingPayments({ rows }: PendingPaymentsProps) {
  return (
    <Card aria-label="Tagihan booking hari ini" className="xl:col-span-7">
      <CardHeader>
        <CardTitle>Belum lunas hari ini</CardTitle>
        <CardDescription>
          Tagih pas pelanggan dateng — tinggal nambahin payment di detail
          booking.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <Empty className="border-dashed py-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <BadgeCheck />
              </EmptyMedia>
              <EmptyTitle>Booking hari ini semua lunas</EmptyTitle>
              <EmptyDescription>
                Gak ada tagihan yang menunggu pembayaran.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          rows.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="font-mono text-xs text-muted-foreground">
                  {row.code}
                </span>
                <Link
                  className="truncate text-sm font-medium hover:underline"
                  href={`/bookings/${row.id}`}
                >
                  {row.customer}
                </Link>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <span className="text-muted-foreground text-xs tabular-nums">
                  {scheduleLabel(row)}
                </span>
                <span className="min-w-24 text-right text-sm font-medium text-destructive tabular-nums">
                  {formatCurrency(row.outstanding)}
                </span>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
