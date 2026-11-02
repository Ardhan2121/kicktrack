import Link from "next/link";

import type { DashboardSummary } from "@repo/contracts/dashboard";

import { formatCurrencyAxis } from "@/lib/utils";

interface StatCellProps {
  label: string;
  value: string;
  hint: string;
  href?: string;
}

function money(value: number): string {
  return `Rp${formatCurrencyAxis(value)}`;
}

function StatCell({ label, value, hint, href }: StatCellProps) {
  const body = (
    <div className="flex flex-col gap-1.5 p-6 transition-colors group-hover/tagihan:bg-accent">
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
      <span className="text-2xl font-semibold tracking-tight tabular-nums">
        {value}
      </span>
      <span className="text-muted-foreground text-xs">{hint}</span>
    </div>
  );

  if (!href) return body;

  return <Link href={href}>{body}</Link>;
}

interface DashboardKpiCardsProps {
  summary: DashboardSummary;
}

export function DashboardKpiCards({ summary }: DashboardKpiCardsProps) {
  return (
    <div
      className="grid grid-cols-2 gap-px overflow-hidden rounded-4xl bg-border ring-1 ring-foreground/5 xl:grid-cols-4"
      aria-label="Ikhtisar hari ini"
    >
      <StatCell
        label="Booking hari ini"
        value={String(summary.bookingCount)}
        hint={`${summary.upcomingCount} akan bermain`}
      />
      <StatCell
        label="Pembayaran bersih"
        value={money(summary.netPayments)}
        hint="total pembayaran hari ini"
      />
      <StatCell
        label="Okupansi hari ini"
        value={`${Math.round(summary.occupancy)}%`}
        hint="persentase jam terisi dari jam operasional"
      />
      <div className="group/tagihan">
        <StatCell
          href="/reports"
          label="Sisa tagihan"
          value={money(summary.outstanding)}
          hint={`${summary.outstandingCount} booking belum lunas · perlu ditindaklanjuti`}
        />
      </div>
    </div>
  );
}
