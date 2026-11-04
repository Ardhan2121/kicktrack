import type { DashboardSummary } from "@repo/contracts/dashboard";

import { CountingMoney } from "@/components/counting-money";
import { StaggerItem } from "@/components/reveal";
import { CountingNumber } from "@repo/ui/components/counting-number";

interface StatCellProps {
  label: string;
  value: React.ReactNode;
  hint: string;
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
          value={<CountingNumber value={summary.bookingCount} duration={1200} />}
          hint={`${summary.upcomingCount} akan bermain`}
        />
      </StaggerItem>
      <StaggerItem delay={0.49} className="bg-background">
        <StatCell
          label="Pembayaran bersih"
          value={<CountingMoney value={summary.netPayments} />}
          hint="total pembayaran hari ini"
        />
      </StaggerItem>
      <StaggerItem delay={0.61} className="bg-background">
        <StatCell
          label="Okupansi hari ini"
          value={
            <>
              <CountingNumber
                value={Math.round(summary.occupancy)}
                duration={1200}
              />
              %
            </>
          }
          hint="persentase jam terisi dari jam operasional"
        />
      </StaggerItem>
      <StaggerItem delay={0.73} className="bg-background">
        <StatCell
          label="Sisa tagihan"
          value={<CountingMoney value={summary.outstanding} />}
          hint={`${summary.outstandingCount} booking belum lunas`}
        />
      </StaggerItem>
    </div>
  );
}
