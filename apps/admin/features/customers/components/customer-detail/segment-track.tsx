import type { Customer } from "@repo/contracts/customers";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Progress } from "@repo/ui/components/progress";

import {
  CUSTOMER_SEGMENT_LABELS,
  CUSTOMER_SEGMENT_ORDER,
} from "../../constants/customer-labels";
import { CUSTOMER_SEGMENT_ICONS } from "../customer-badges";
import { daysSince } from "../../lib/detail-derive";

export function SegmentTrack({ customer }: { customer: Customer }) {
  const activeIdx = CUSTOMER_SEGMENT_ORDER.indexOf(customer.segment);
  const freshness = daysSince(
    customer.statistics.lastCompletedAt ?? customer.registeredAt,
  );

  return (
    <Card aria-label="Jalur segmen">
      <CardHeader className="border-b">
        <CardTitle>Jalur segmen</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <ol
          className="flex min-w-[560px] items-start"
          aria-label={`Posisi segmen: ${CUSTOMER_SEGMENT_LABELS[customer.segment]}`}
        >
          {CUSTOMER_SEGMENT_ORDER.map((seg, i) => {
            const Icon = CUSTOMER_SEGMENT_ICONS[seg];
            const isCurrent = i === activeIdx;
            const isPassed = i < activeIdx;
            return (
              <li key={seg} className="flex flex-1 items-start last:flex-none">
                <div className="flex flex-col items-center gap-1.5">
                  <span
                    aria-current={isCurrent ? "step" : undefined}
                    className={`flex size-9 items-center justify-center rounded-md border text-xs font-semibold ${
                      isCurrent
                        ? "border-primary bg-primary text-primary-foreground"
                        : isPassed
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground bg-background"
                    }`}
                  >
                    <Icon aria-hidden className="size-4" />
                  </span>
                  <span
                    className={`text-xs ${isCurrent ? "font-semibold" : "text-muted-foreground"}`}
                  >
                    {CUSTOMER_SEGMENT_LABELS[seg]}
                    {isCurrent ? " ●" : ""}
                  </span>
                </div>
                {i < CUSTOMER_SEGMENT_ORDER.length - 1 ? (
                  <span
                    aria-hidden
                    className={`mx-2 mt-4 h-px flex-1 ${i < activeIdx ? "bg-primary" : "bg-border"}`}
                  />
                ) : null}
              </li>
            );
          })}
        </ol>
      </CardContent>
      {customer.segment === "passive" && freshness !== null ? (
        <CardFooter className="flex-col items-stretch gap-2 border-t">
          <CardDescription className="text-xs tracking-wide uppercase">
            Kesegaran · {freshness} hari sejak terakhir main
          </CardDescription>
          <Progress
            value={Math.max(0, Math.min(100, 100 - freshness))}
            aria-label={`${freshness} hari sejak terakhir main`}
          />
        </CardFooter>
      ) : null}
    </Card>
  );
}
