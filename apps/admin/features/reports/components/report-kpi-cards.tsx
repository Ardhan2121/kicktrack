import { CountingMoney } from "@/components/counting-money";
import { CountingNumber } from "@repo/ui/components/counting-number";

import type { ReportSummary } from "@repo/contracts/reports";

interface StatCellProps {
  label: string;
  value: React.ReactNode;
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
        value={<CountingMoney value={summary.bookingValue} />}
        hint={`${summary.bookingCount} booking · berdasarkan tanggal bermain`}
      />
      <StatCell
        label="Pembayaran bersih"
        value={<CountingMoney value={summary.netPayments} />}
        hint={`${summary.paymentCount} transaksi · berdasarkan tanggal pembayaran`}
      />
      <StatCell
        label="Sisa tagihan"
        value={<CountingMoney value={summary.outstanding} />}
        hint={`${summary.outstandingCount} booking`}
      />
      <StatCell
        label="Okupansi rata-rata"
        value={
          <>
            <CountingNumber
              value={summary.avgOccupancy}
              duration={1200}
              decimals={Number.isInteger(summary.avgOccupancy) ? 0 : 1}
            />
            %
          </>
        }
        hint={`${fieldCount} unit lapangan`}
      />
    </div>
  );
}
