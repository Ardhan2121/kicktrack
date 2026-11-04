import { Progress } from "@repo/ui/components/progress";

interface BookingPaymentMeterProps {
  totalPrice: number;
  verified: number;
  outstanding: number;
  /** No-show/cancelled: meter menandai DP hangus, bukan sisa tagihan. */
  released?: boolean;
}

export function BookingPaymentMeter({
  totalPrice,
  verified,
  released = false,
}: BookingPaymentMeterProps) {
  const percent =
    totalPrice > 0 ? Math.min(Math.round((verified / totalPrice) * 100), 100) : 0;

  return (
    <div className="flex items-center gap-3">
      <Progress
        value={percent}
        className="h-2"
        aria-label={
          released ? "Porsi DP yang terhangus" : "Perset progress pembayaran"
        }
      />
      <span className="text-sm font-medium tabular-nums">
        {released ? `Hangus ${percent}%` : `${percent}%`}
      </span>
    </div>
  );
}
