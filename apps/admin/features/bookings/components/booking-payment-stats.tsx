import { cn, formatCurrency } from "@/lib/utils";
import { CountingMoney } from "@/components/counting-money";

interface StatCellProps {
  label: string;
  value: React.ReactNode;
  hint: string;
  destructive?: boolean;
  className?: string;
}

function StatCell({ label, value, hint, destructive, className }: StatCellProps) {
  return (
    <div className={cn("bg-card flex flex-col gap-1 p-4", className)}>
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
      <span
        className={cn(
          "tabular-nums text-xl font-semibold tracking-tight",
          destructive && "text-destructive",
        )}
      >
        {value}
      </span>
      <span className="text-muted-foreground text-xs">{hint}</span>
    </div>
  );
}

interface BookingPaymentStatsProps {
  total: number;
  verified: number;
  outstanding: number;
  minimumDownPayment: number;
}

export function BookingPaymentStats({
  total,
  verified,
  outstanding,
  minimumDownPayment,
}: BookingPaymentStatsProps) {
  return (
    <div
      className="ring-foreground/5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border ring-1 sm:grid-cols-3"
      aria-label="Ikhtisar pembayaran"
    >
      <StatCell
        label="Total"
        value={<CountingMoney value={total} />}
        hint={`DP min ${formatCurrency(minimumDownPayment)}`}
      />
      <StatCell
        label="Terbayar"
        value={<CountingMoney value={verified} />}
        hint="kwitansi tervalidasi"
      />
      <StatCell
        label="Sisa tagihan"
        value={<CountingMoney value={outstanding} />}
        hint={outstanding > 0 ? "belum terbayar" : "lunas penuh"}
        destructive={outstanding > 0}
        className="col-span-2 sm:col-span-1"
      />
    </div>
  );
}
