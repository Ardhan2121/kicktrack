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
        <CardDescription>Menunggu pembayaran dari booking hari ini.</CardDescription>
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
                Tidak ada tagihan yang menunggu pembayaran.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          rows.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <Link
                  className="truncate font-mono text-sm font-medium hover:underline"
                  href={`/bookings/${row.id}`}
                >
                  {row.code}
                </Link>
                <span className="truncate text-xs text-muted-foreground">
                  {row.customer} · {scheduleLabel(row)}
                </span>
              </div>
              <span className="shrink-0 text-right text-sm font-medium text-destructive tabular-nums">
                {formatCurrency(row.outstanding)}
              </span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
