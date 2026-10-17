import type { AvailabilityResponse } from "@repo/contracts/bookings";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@repo/ui/components/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Separator } from "@repo/ui/components/separator";

import { useFormat } from "@/features/venue/hooks/use-venue-datetime";

interface BookingSummaryProps {
  quote: AvailabilityResponse | null | undefined;
  initialPayment: number;
  fieldTypeName?: string;
  unitName?: string;
  date: string;
}

export function BookingSummary({
  quote,
  initialPayment,
  fieldTypeName,
  unitName,
  date,
}: BookingSummaryProps) {
  const { formatDate } = useFormat();
  const remainingBalance = quote
    ? Math.max(quote.totalPrice - initialPayment, 0)
    : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ringkasan booking</CardTitle>
        <CardDescription>
          Harga dan unit mengikuti jadwal yang dipilih.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {!quote ? (
          <p className="text-muted-foreground text-sm">
            Lengkapi jadwal untuk melihat ringkasan.
          </p>
        ) : quote.isAvailable ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-muted-foreground text-xs">Unit tersedia</p>
                <p className="font-medium">
                  {unitName ? `Lapangan ${unitName}` : "Tersedia"}
                </p>
                <p className="text-muted-foreground text-sm">
                  {fieldTypeName ? `${fieldTypeName} · ` : ""}
                  {formatDate(date)}
                </p>
              </div>
              <Badge>Tersedia</Badge>
            </div>

            <div className="flex flex-col gap-2">
              {quote.sessions.map((session) => (
                <div
                  key={session.startTime}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-muted-foreground">
                    {session.startTime}-{session.endTime}
                  </span>
                  <span>{formatCurrency(session.pricePerSession)}</span>
                </div>
              ))}
            </div>

            <Separator />

            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between gap-3 font-medium">
                <dt>Total harga</dt>
                <dd>{formatCurrency(quote.totalPrice)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Minimal DP</dt>
                <dd>{formatCurrency(quote.minimumDownPayment)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Payment awal</dt>
                <dd>{formatCurrency(initialPayment)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Sisa tagihan</dt>
                <dd>{formatCurrency(remainingBalance)}</dd>
              </div>
            </dl>

            {initialPayment < quote.minimumDownPayment ? (
              <p className="text-destructive text-sm">
                Payment awal belum memenuhi minimal DP.
              </p>
            ) : initialPayment > quote.totalPrice ? (
              <p className="text-destructive text-sm">
                Payment awal melebihi total harga.
              </p>
            ) : (
              <p className="text-muted-foreground text-sm">
                Payment awal memenuhi minimal DP.
              </p>
            )}
          </>
        ) : (
          <div className="flex flex-col gap-2">
            <Badge variant="secondary" className="w-fit">
              Tidak tersedia
            </Badge>
            <p className="text-muted-foreground text-sm">
              {quote.unavailableReason}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
