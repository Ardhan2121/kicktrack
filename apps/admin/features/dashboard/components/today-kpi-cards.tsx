import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
} from "@repo/ui/components/card";
import { Banknote, CalendarCheck2, ReceiptText } from "lucide-react";
import Link from "next/link";
import { TODAY_KPI } from "../data/dashboard-preview";

export function TodayKpiCards() {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <Card size="sm">
        <CardHeader>
          <CardDescription>Booking hari ini</CardDescription>
          <CardAction className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-full">
            <CalendarCheck2 />
          </CardAction>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-semibold tracking-tight tabular-nums">
            {TODAY_KPI.bookingCount}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            {TODAY_KPI.upcomingCount} akan bermain
          </p>
        </CardContent>
      </Card>

      <Card size="sm">
        <CardHeader>
          <CardDescription>Diterima hari ini</CardDescription>
          <CardAction className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-full">
            <Banknote />
          </CardAction>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-semibold tracking-tight tabular-nums">
            {TODAY_KPI.bersih}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            pembayaran bersih
          </p>
        </CardContent>
      </Card>

      <Link href="/reports" className="block">
        <Card size="sm" className="transition-colors hover:border-primary/40">
          <CardHeader>
            <CardDescription>Sisa tagihan</CardDescription>
            <CardAction className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-full">
              <ReceiptText />
            </CardAction>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tracking-tight tabular-nums">
              {TODAY_KPI.tagihan}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              dari {TODAY_KPI.tagihanCount} booking · perlu ditagih
            </p>
          </CardContent>
        </Card>
      </Link>
    </section>
  );
}
