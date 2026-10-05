"use client";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@repo/ui/components/chart";
import { Cell, Pie, PieChart } from "recharts";
import { SEGMENTS, SEGMENT_TOTAL } from "../data/reports-preview";

const chartConfig = {
  baru: { label: "Baru", color: "var(--chart-1)" },
  aktif: { label: "Aktif", color: "var(--chart-2)" },
  loyal: { label: "Loyal", color: "var(--chart-4)" },
  pasif: { label: "Pasif", color: "var(--chart-3)" },
} satisfies ChartConfig;

export function SegmentDonut() {
  return (
    <div className="flex items-center gap-6">
      <div className="relative size-40 shrink-0">
        <ChartContainer
          config={chartConfig}
          className="size-40 [&_.recharts-tooltip-wrapper]:z-20"
        >
          <PieChart accessibilityLayer>
            <ChartTooltip
              content={
                <ChartTooltipContent
                  nameKey="key"
                  formatter={(value, name) => {
                    const segment = SEGMENTS.find(
                      (s) => s.key === String(name ?? ""),
                    );
                    return (
                      <div className="flex w-full items-center gap-2">
                        <span
                          className="size-2.5 shrink-0 rounded-[2px]"
                          style={{ background: segment?.fill }}
                        />
                        <span className="text-muted-foreground">
                          {segment?.name ?? String(name ?? "")}
                        </span>
                        <span className="ml-auto font-medium tabular-nums">
                          {value} pelanggan
                        </span>
                      </div>
                    );
                  }}
                />
              }
            />
            <Pie
              data={[...SEGMENTS]}
              dataKey="count"
              nameKey="key"
              innerRadius={54}
              outerRadius={78}
              paddingAngle={4}
            >
              {SEGMENTS.map((s) => (
                <Cell
                  key={s.key}
                  fill={s.fill}
                  stroke="var(--card)"
                  strokeWidth={2}
                />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="bg-card pointer-events-none absolute inset-6 flex flex-col items-center justify-center rounded-full">
          <span className="text-2xl font-semibold tabular-nums">
            {SEGMENT_TOTAL}
          </span>
          <span className="text-muted-foreground text-xs">pelanggan</span>
        </div>
      </div>
      <ul className="flex min-w-0 flex-1 flex-col gap-3">
        {SEGMENTS.map((s) => (
          <li key={s.key} className="flex items-center gap-3 text-sm">
            <span
              className="size-3 shrink-0 rounded-full"
              style={{ background: s.fill }}
            />
            <span className="min-w-0 flex-1 truncate font-medium">
              {s.name}
            </span>
            <span className="text-muted-foreground text-xs tabular-nums">
              {s.share}
            </span>
            <span className="w-8 text-right font-semibold tabular-nums">
              {s.count}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
