import Link from "next/link";

import { Button } from "@repo/ui/components/button";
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
import { CalendarClock } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

import type { DashboardNextUp } from "@repo/contracts/dashboard";

interface NextUpBookingProps {
  nextUp: DashboardNextUp | null;
}

export function NextUpBooking({ nextUp }: NextUpBookingProps) {
  return (
    <Card aria-label="Booking berikutnya" className="xl:col-span-5">
      <CardHeader>
        <CardTitle>Booking berikutnya</CardTitle>
        <CardDescription>
          Booking berikutnya yang akan dimulai hari ini.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {!nextUp ? (
          <Empty className="border-dashed py-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CalendarClock />
              </EmptyMedia>
              <EmptyTitle>Belum ada booking yang menunggu</EmptyTitle>
              <EmptyDescription>
                Tidak ada booking berstatus Terjadwal yang akan dimulai hari
                ini.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-2xl font-semibold tracking-tight tabular-nums">
                  {nextUp.start.replace(":", ".")}–
                  {nextUp.end.replace(":", ".")}
                </p>
                <p className="mt-1 font-medium">{nextUp.customer}</p>
                <p className="text-muted-foreground text-sm">
                  Lapangan {nextUp.unitName} · {nextUp.code}
                </p>
              </div>
            </div>
            {nextUp.outstanding > 0 ? (
              <div className="bg-muted flex items-center justify-between gap-4 rounded-3xl p-4">
                <div>
                  <p className="font-heading text-sm font-medium">
                    Sisa tagihan
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Ditagihkan saat pelanggan tiba di lokasi
                  </p>
                </div>
                <span className="text-lg font-semibold text-destructive tabular-nums">
                  {formatCurrency(nextUp.outstanding)}
                </span>
              </div>
            ) : null}
            <Button asChild variant="outline" size="sm" className="self-start">
              <Link href={`/bookings/${nextUp.id}`}>Lihat detail</Link>
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
