import type { DashboardSummary } from "@repo/contracts/dashboard";

import { StaggerItem } from "@/components/reveal";
import { formatCurrencyAxis } from "@/lib/utils";

interface StatCellProps {
  label: string;
  value: string;
  hint: string;
}

function money(value: number): string {
  return `Rp${formatCurrencyAxis(value)}`;
}

function StatCell({ label, value, hint }: StatCellProps) {
  return (
    <div className="flex flex-col gap-1.5 p-6">
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
      <span className="text-2xl font-semibold tracking-tight tabular-nums">
        {value}
      </span>
      <span className="text-muted-foreground text-xs">{hint}</span>
    </div>
  );
}

interface DashboardKpiCardsProps {
  summary: DashboardSummary;
}

export function DashboardKpiCards({ summary }: DashboardKpiCardsProps) {
  // Delay mengikuti urutan stagger section di dashboard-page.tsx:
  // section "Ikhtisar" mulai 0.17s, cell mulai 0.2s setelahnya.
  return (
    <div
      className="grid grid-cols-2 gap-px overflow-hidden rounded-4xl bg-border ring-1 ring-foreground/5 xl:grid-cols-4"
      aria-label="Ikhtisar hari ini"
    >
      <StaggerItem delay={0.37} className="bg-background">
        <StatCell
          label="Booking hari ini"
          value={String(summary.bookingCount)}
          hint={`${summary.upcomingCount} akan bermain`}
        />
      </StaggerItem>
      <StaggerItem delay={0.49} className="bg-background">
        <StatCell
          label="Pembayaran bersih"
          value={money(summary.netPayments)}
          hint="total pembayaran hari ini"
        />
      </StaggerItem>
      <StaggerItem delay={0.61} className="bg-background">
        <StatCell
          label="Okupansi hari ini"
          value={`${Math.round(summary.occupancy)}%`}
          hint="persentase jam terisi dari jam operasional"
        />
      </StaggerItem>
      <StaggerItem delay={0.73} className="bg-background">
        <StatCell
          label="Sisa tagihan"
          value={money(summary.outstanding)}
          hint={`${summary.outstandingCount} booking belum lunas`}
        />
      </StaggerItem>
    </div>
  );
}
