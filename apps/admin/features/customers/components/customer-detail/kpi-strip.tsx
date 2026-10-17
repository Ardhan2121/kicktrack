import type { Customer } from "@repo/contracts/customers";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardDescription } from "@repo/ui/components/card";
import { X } from "lucide-react";
import { useMemo } from "react";

import { daysSinceLabel, deriveKpis } from "../../lib/detail-derive";
import { useFormat } from "@/features/venue/hooks/use-venue-datetime";

function KpiCell({
  label,
  value,
  hint,
  alert,
}: {
  label: string;
  value: string;
  hint: string;
  alert?: boolean;
}) {
  return (
    <div
      className={`flex flex-col gap-1 p-4 ${alert ? "bg-destructive/5" : ""}`}
    >
      <CardDescription className="text-[11px] font-medium tracking-wider uppercase">
        {label}
      </CardDescription>
      <p
        className={`text-xl font-semibold tracking-tight ${alert ? "text-destructive flex items-center gap-1.5" : ""}`}
      >
        {alert ? <X aria-hidden className="size-4" /> : null}
        {value}
      </p>
      <CardDescription
        className={alert ? "text-destructive font-medium" : undefined}
      >
        {hint}
      </CardDescription>
    </div>
  );
}

export function KpiStrip({ customer }: { customer: Customer }) {
  const { formatDate } = useFormat();
  const kpis = useMemo(() => deriveKpis(customer), [customer]);
  const avgLabel =
    kpis.avgPerBooking === null
      ? "—"
      : formatCurrency(Math.round(kpis.avgPerBooking));
  const lastVisitLabel = customer.statistics.lastCompletedAt
    ? formatDate(customer.statistics.lastCompletedAt)
    : "Belum ada";
  const noShowPct = `${Math.round(kpis.noShowRatio * 100)}%`;

  return (
    <Card aria-label="Indikator pelanggan" className="overflow-hidden p-0">
      <CardContent className="p-0">
        <div className="bg-border grid grid-cols-2 gap-px md:grid-cols-3 xl:grid-cols-6">
          <div className="bg-card">
            <KpiCell
              label="Total kunjungan"
              value={String(customer.statistics.completedBookings)}
              hint="completed"
            />
          </div>
          <div className="bg-card">
            <KpiCell
              label="Total belanja"
              value={formatCurrency(customer.statistics.netPayments)}
              hint="netPayments"
            />
          </div>
          <div className="bg-card">
            <KpiCell
              label="Kunjungan terakhir"
              value={lastVisitLabel}
              hint={daysSinceLabel(customer.statistics.lastCompletedAt)}
            />
          </div>
          <div className="bg-card">
            <KpiCell
              label="Rata-rata / booking"
              value={avgLabel}
              hint="net ÷ completed"
            />
          </div>
          <div className="bg-card">
            <KpiCell
              label="Sisa tagihan aktif"
              value={formatCurrency(kpis.outstandingActive)}
              hint={kpis.outstandingActive > 0 ? "Perlu ditagih" : "Lunas"}
              alert={kpis.outstandingActive > 0}
            />
          </div>
          <div className="bg-card">
            <KpiCell
              label="No-show"
              value={`${customer.statistics.noShows} · ${noShowPct}`}
              hint={`dari ${kpis.totalBookings} booking`}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
