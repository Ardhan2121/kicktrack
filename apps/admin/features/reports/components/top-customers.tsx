import { Badge } from "@repo/ui/components/badge";
import { Separator } from "@repo/ui/components/separator";

import { CUSTOMER_SEGMENT_LABELS } from "@/lib/labels";

import type { ReportResponse } from "@repo/contracts/reports";

interface TopCustomersProps {
  topCustomers: ReportResponse["topCustomers"];
  repeatCustomers: number;
}

export function TopCustomers({
  topCustomers,
  repeatCustomers,
}: TopCustomersProps) {
  return (
    <>
      <div className="bg-muted flex items-center justify-between gap-4 rounded-3xl p-4">
        <div>
          <p className="text-sm font-medium">Repeat customer</p>
          <p className="text-muted-foreground text-xs">
            pelanggan dengan ≥2 booking selesai dalam rentang
          </p>
        </div>
        <span className="text-2xl font-semibold tabular-nums">
          {repeatCustomers}
        </span>
      </div>
      {topCustomers.length > 0 ? <Separator /> : null}
      {topCustomers.length === 0 ? (
        <p className="text-muted-foreground text-xs">
          Belum ada booking selesai dalam rentang ini.
        </p>
      ) : (
        topCustomers.map((customer) => (
          <div key={customer.id} className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">
                {customer.teamName || customer.name}
              </p>
              <p className="text-muted-foreground text-xs">
                {customer.completedCount} selesai
                {customer.favoriteUnit
                  ? ` · favorit ${customer.favoriteUnit}`
                  : ""}
              </p>
            </div>
            <Badge variant="secondary">
              {CUSTOMER_SEGMENT_LABELS[customer.segment]}
            </Badge>
          </div>
        ))
      )}
    </>
  );
}
