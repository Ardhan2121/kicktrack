import { Progress } from "@repo/ui/components/progress";

import { formatCurrency } from "@/lib/utils";

interface BookingPaymentMeterProps {
  totalPrice: number;
  verified: number;
  outstanding: number;
}

export function BookingPaymentMeter({
  totalPrice,
  verified,
  outstanding,
}: BookingPaymentMeterProps) {
  const percent =
    totalPrice > 0 ? Math.min(Math.round((verified / totalPrice) * 100), 100) : 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-muted-foreground text-sm">Terbayar</span>
        <span className="text-sm font-medium tabular-nums">{percent}%</span>
      </div>
      <Progress value={percent} className="h-2" />
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="tabular-nums">{formatCurrency(verified)}</span>
        <span
          className={`tabular-nums ${
            outstanding > 0
              ? "text-destructive font-medium"
              : "text-muted-foreground"
          }`}
        >
          Sisa {formatCurrency(outstanding)}
        </span>
      </div>
    </div>
  );
}
