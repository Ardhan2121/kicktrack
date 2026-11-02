import { formatCurrencyAxis } from "@/lib/utils";

import type { ReportSummary } from "@repo/contracts/reports";

interface StatCellProps {
  label: string;
  value: string;
  hint: string;
}

function StatCell({ label, value, hint }: StatCellProps) {
  return (
    <div className="flex flex-col gap-1.5 bg-card p-6">
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
      <span className="text-2xl font-semibold tracking-tight tabular-nums">
        {value}
      </span>
      <span className="text-muted-foreground text-xs">{hint}</span>
    </div>
  );
}

function money(value: number): string {
  return `Rp${formatCurrencyAxis(value)}`;
}

interface ReportKpiCardsProps {
  summary: ReportSummary;
  fieldCount: number;
}

export function ReportKpiCards({
  summary,
  fieldCount,
}: ReportKpiCardsProps) {
  return (
    <div
      className="grid grid-cols-2 gap-px overflow-hidden rounded-4xl bg-border ring-1 ring-foreground/5 xl:grid-cols-4"
      aria-label="Ikhtisar periode"
    >
      <StatCell
        label="Nilai booking"
        value={money(summary.bookingValue)}
        hint={`${summary.bookingCount} booking · berdasarkan tanggal bermain`}
      />
      <StatCell
        label="Pembayaran bersih"
        value={money(summary.netPayments)}
        hint={`${summary.paymentCount} transaksi · berdasarkan tanggal pembayaran`}
      />
      <StatCell
        label="Sisa tagihan"
        value={money(summary.outstanding)}
        hint={`${summary.outstandingCount} booking`}
      />
      <StatCell
        label="Okupansi rata-rata"
        value={`${summary.avgOccupancy}%`}
        hint={`${fieldCount} unit lapangan`}
      />
    </div>
  );
}
