import { Badge } from "@repo/ui/components/badge";
import { Separator } from "@repo/ui/components/separator";
import { REPEAT, TOP_CUSTOMERS } from "../data/reports-preview";

export function TopCustomers() {
  return (
    <>
      <div className="bg-muted flex items-center justify-between gap-4 rounded-3xl p-4">
        <div>
          <p className="text-sm font-medium">Repeat customer</p>
          <p className="text-muted-foreground text-xs">{REPEAT.note}</p>
        </div>
        <span className="text-2xl font-semibold tabular-nums">
          {REPEAT.count}
        </span>
      </div>
      <Separator />
      {TOP_CUSTOMERS.map((c) => (
        <div key={c.name} className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{c.name}</p>
            <p className="text-muted-foreground text-xs">{c.detail}</p>
          </div>
          <Badge variant={c.tag === "Aktif" ? "outline" : "secondary"}>
            {c.tag}
          </Badge>
        </div>
      ))}
    </>
  );
}
