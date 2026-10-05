import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Separator } from "@repo/ui/components/separator";
import { TODAY_BOOKINGS } from "../data/dashboard-preview";

function paymentDot(payment: string) {
  if (payment === "Lunas") return "var(--chart-1)";
  if (payment.startsWith("DP")) return "var(--chart-4)";
  return "var(--destructive)";
}

export function TodaySchedule() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Jadwal hari ini</CardTitle>
        <CardDescription>
          Booking yang sedang dan akan berlangsung di seluruh lapangan.
        </CardDescription>
        <CardAction>
          <span className="text-muted-foreground text-xs tabular-nums">
            {TODAY_BOOKINGS.length} booking
          </span>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col">
        {TODAY_BOOKINGS.map((booking, index) => (
          <div key={`${booking.time}-${booking.field}`}>
            {index > 0 ? <Separator /> : null}
            <div className="grid gap-3 py-4 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-center">
              <div>
                <p className="font-medium tabular-nums">{booking.time}</p>
                <p className="text-muted-foreground text-xs">
                  Lapangan {booking.field}
                </p>
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium">{booking.customer}</p>
                <p className="text-muted-foreground text-xs">
                  {booking.detail}
                </p>
              </div>
                  <div className="flex flex-col gap-1 sm:items-end">
                    <span className="flex items-center gap-1.5 text-xs font-medium">
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ background: paymentDot(booking.payment) }}
                      />
                      {booking.payment}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {booking.status}
                    </span>
                  </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
