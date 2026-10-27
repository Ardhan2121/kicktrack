"use client";

import type { Customer } from "@repo/contracts/customers";
import { formatCurrency, formatCurrencyAxis } from "@/lib/utils";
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
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { useMemo } from "react";

import { formatMonth } from "@/lib/datetime";
import {
  useVenueToday,
} from "@/features/venue/hooks/use-venue-datetime";
import {
  monthlyActivity,
  fieldUsage,
  type UsageItem,
} from "../../lib/detail-derive";
import { EmptyBlock } from "./detail-fallbacks";

export function FieldUsageCard({ customer }: { customer: Customer }) {
  const usage = useMemo(() => fieldUsage(customer.bookings), [customer.bookings]);
  const chartConfig = useMemo(
    () =>
      Object.fromEntries(
        usage.map(
          (item): [string, { label: string; color: string }] => [
            item.key,
            { label: item.name, color: item.fill },
          ],
        ),
      ) satisfies ChartConfig,
    [usage],
  );
  const total = usage.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card aria-label="Unit lapangan tersering" className="h-full">
      <CardHeader className="border-b">
        <CardTitle>Unit tersering</CardTitle>
        <CardDescription>Dari semua booking.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-6">
        {usage.length === 0 ? (
          <EmptyBlock title="Belum ada unit" />
        ) : (
          <>
            <div className="relative min-h-64 w-full flex-1">
              <ChartContainer
                config={chartConfig}
                className="h-full w-full [&_.recharts-tooltip-wrapper]:z-20"
              >
                <PieChart accessibilityLayer>
                  <ChartTooltip content={<ChartTooltipContent nameKey="key" />} />
              <Pie
                data={usage}
                dataKey="count"
                nameKey="key"
                innerRadius="58%"
                outerRadius="88%"
                paddingAngle={4}
                animationDuration={250}
                animationEasing="ease-out"
              >
                    {usage.map((item: UsageItem) => (
                      <Cell
                        key={item.key}
                        fill={item.fill}
                        stroke="var(--card)"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-semibold tabular-nums">
                  {total}
                </span>
                <span className="text-muted-foreground text-xs">booking</span>
              </div>
            </div>
            <ul className="flex flex-col gap-2.5 text-sm">
              {usage.map((item) => (
                <li key={item.key} className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="size-2.5 shrink-0 rounded-[2px]"
                    style={{ background: item.fill }}
                  />
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {item.name}
                  </span>
                  <span className="text-muted-foreground text-xs tabular-nums">
                    {total > 0 ? Math.round((item.count / total) * 100) : 0}%
                  </span>
                  <span className="w-8 text-right font-semibold tabular-nums">
                    {item.count}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}

const paymentsConfig = {
  pembayaran: { label: "Pembayaran", color: "var(--chart-2)" },
} satisfies ChartConfig;

export function PaymentsAreaCard({ customer }: { customer: Customer }) {
  const today = useVenueToday();
  const data = useMemo(
    () => monthlyActivity(customer.bookings, customer.transactions, today),
    [customer.bookings, customer.transactions, today],
  );
  const chartData = useMemo(
    () =>
      data.map((row) => ({
        label: formatMonth(row.y, row.m),
        pembayaran: row.payments,
      })),
    [data],
  );
  const hasPayments = chartData.some((row) => row.pembayaran > 0);

  return (
    <Card aria-label="Pembayaran per bulan" className="h-full">
      <CardHeader className="border-b">
        <CardTitle>Pembayaran per bulan</CardTitle>
        <CardDescription>
          Kwitansi terverifikasi, 12 bulan terakhir.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        {hasPayments ? (
          <ChartContainer
            config={paymentsConfig}
            className="min-h-52 w-full max-h-64 flex-1"
          >
            <AreaChart
              accessibilityLayer
              data={chartData}
              margin={{ left: 8, right: 8, top: 8 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                minTickGap={20}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={56}
                tickFormatter={(value: number) => formatCurrencyAxis(value)}
                domain={[0, (max: number) => (max === 0 ? 4 : Math.ceil(max * 1.1))]}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value, name) => (
                      <div className="flex w-full items-center gap-2">
                        <span
                          className="size-2.5 shrink-0 rounded-[2px]"
                          style={{
                            background: `var(--color-${String(name)})`,
                          }}
                        />
                        <span className="text-muted-foreground">
                          {paymentsConfig.pembayaran.label}
                        </span>
                        <span className="ml-auto font-medium tabular-nums">
                          {formatCurrency(Number(value))}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent />} />
              <Area
                dataKey="pembayaran"
                type="monotone"
                stroke="var(--color-pembayaran)"
                fill="var(--color-pembayaran)"
                fillOpacity={0.1}
                animationDuration={250}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ChartContainer>
        ) : (
          <div className="text-muted-foreground flex min-h-52 max-h-64 flex-1 items-center justify-center rounded-md border border-dashed text-sm">
            Belum ada pembayaran dalam 12 bulan terakhir.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
