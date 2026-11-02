"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@repo/ui/components/chart";
import { Area, Bar, CartesianGrid, ComposedChart, XAxis, YAxis } from "recharts";

import { useFormat } from "@/features/venue/hooks/use-venue-datetime";
import { formatCurrencyAxis } from "@/lib/utils";

import type { ReportTrendPoint } from "@repo/contracts/reports";

const chartConfig = {
  bookingValue: { label: "Nilai booking", color: "var(--chart-1)" },
  netPayment: { label: "Pembayaran bersih", color: "var(--chart-2)" },
} satisfies ChartConfig;

interface PeriodTrendChartProps {
  trend: ReportTrendPoint[];
}

export function PeriodTrendChart({ trend }: PeriodTrendChartProps) {
  const { formatDate } = useFormat();
  const data = trend.map((point) => ({
    ...point,
    tanggal: formatDate(point.date, "short"),
  }));
  const maxValue = Math.max(
    ...data.map((point) => Math.max(point.bookingValue, point.netPayment)),
  );

  return (
    <Card aria-label="Tren booking dan pembayaran per tanggal">
      <CardHeader>
        <CardTitle>Tren Booking vs Pembayaran</CardTitle>
        <CardDescription>
          Nilai booking dihitung berdasarkan tanggal bermain, pembayaran
          bersih berdasarkan tanggal transaksi.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={chartConfig}
          className="h-56 w-full"
        >
          <ComposedChart
            accessibilityLayer
            data={data}
            margin={{ left: 8, right: 8, top: 8 }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="tanggal"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              minTickGap={24}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={48}
              tickFormatter={formatCurrencyAxis}
              domain={[0, maxValue === 0 ? 4 : Math.ceil(maxValue * 1.1)]}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value, name) => (
                    <div className="flex w-full items-center gap-2">
                      <span
                        className="size-2.5 shrink-0 rounded-[2px]"
                        style={{
                          background: `var(--color-${String(name ?? "")})`,
                        }}
                      />
                      <span className="text-muted-foreground font-medium">
                        {name === "bookingValue"
                          ? "Nilai booking"
                          : "Pembayaran bersih"}
                      </span>
                      <span className="ml-auto font-mono font-medium tabular-nums">
                        {formatCurrencyAxis(Number(value ?? 0))}
                      </span>
                    </div>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar
              dataKey="bookingValue"
              fill="var(--color-bookingValue)"
              radius={3}
              barSize={14}
              animationDuration={250}
              animationEasing="ease-out"
            />
            <Area
              dataKey="netPayment"
              type="monotone"
              stroke="var(--color-netPayment)"
              fill="var(--color-netPayment)"
              fillOpacity={0.1}
              strokeWidth={2}
              animationDuration={250}
              animationEasing="ease-out"
            />
          </ComposedChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
