import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@repo/ui/components/card";
import { Banknote, CalendarCheck2, ReceiptText } from "lucide-react";
import { KILAS, type Kilas } from "../data/reports-preview";

export function ReportKpiCards({ kilas = KILAS }: { kilas?: Kilas }) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <Card size="sm">
        <CardHeader>
          <CardDescription>Nilai booking</CardDescription>
          <CardAction className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-full">
            <CalendarCheck2 />
          </CardAction>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold tracking-tight">
            {kilas.nilaiBooking}
          </p>
        </CardContent>
        <CardFooter>
          <p className="text-muted-foreground text-xs">
            67 booking · ikut tanggal bermain
          </p>
        </CardFooter>
      </Card>

      <Card size="sm">
        <CardHeader>
          <CardDescription>Pembayaran bersih</CardDescription>
          <CardAction className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-full">
            <Banknote />
          </CardAction>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold tracking-tight">
            {kilas.bersih}
          </p>
        </CardContent>
        <CardFooter>
          <p className="text-muted-foreground text-xs">
            Payment {kilas.payment} − refund {kilas.refund}
          </p>
        </CardFooter>
      </Card>

      <Card size="sm">
        <CardHeader>
          <CardDescription>Sisa tagihan</CardDescription>
          <CardAction className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-full">
            <ReceiptText />
          </CardAction>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold tracking-tight">
            {kilas.tagihan}
          </p>
        </CardContent>
        <CardFooter>
          <p className="text-muted-foreground text-xs">
            Dari 9 booking · perlu ditagih
          </p>
        </CardFooter>
      </Card>
    </section>
  );
}
