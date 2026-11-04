"use client";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@repo/ui/components/chart";
import { Cell, Pie, PieChart } from "recharts";

import type { SegmentSlice } from "../lib/report-derive";

function buildConfig(segments: SegmentSlice[]): ChartConfig {
  return Object.fromEntries(
    segments.map((segment) => [
      segment.key,
      { label: segment.name, color: segment.fill },
    ]),
  );
}

interface SegmentDonutProps {
  segments: SegmentSlice[];
  total: number;
}

export function SegmentDonut({ segments, total }: SegmentDonutProps) {
  const chartConfig = buildConfig(segments);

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
                    const segment = segments.find(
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
                          {String(value ?? "0")} pelanggan
                        </span>
                      </div>
                    );
                  }}
                />
              }
            />
            <Pie
              data={segments.map((segment) => ({ ...segment }))}
              dataKey="count"
              nameKey="key"
              innerRadius={54}
              outerRadius={78}
              paddingAngle={4}
            >
              {segments.map((s) => (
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
          <span className="text-2xl font-semibold tabular-nums">{total}</span>
          <span className="text-muted-foreground text-xs">pelanggan</span>
        </div>
      </div>
      <ul className="flex min-w-0 flex-1 flex-col gap-3">
        {segments.map((s) => (
          <li key={s.key} className="flex flex-col gap-1.5">
            <div className="flex items-center gap-3 text-sm">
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
            </div>
            <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
              <div
                className="h-full rounded-full"
                style={{
                  width: s.share,
                  minWidth: s.count > 0 ? "6px" : undefined,
                  background: s.fill,
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
