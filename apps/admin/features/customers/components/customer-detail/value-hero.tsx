"use client";

import type { Customer } from "@repo/contracts/customers";
import { formatCurrency, formatCurrencyAxis } from "@/lib/utils";
import { CountingMoney } from "@/components/counting-money";
import { CountingNumber } from "@repo/ui/components/counting-number";
import {
  Card,
  CardDescription,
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
import { useMemo } from "react";

import { formatMonth } from "@/lib/datetime";
import {
  useFormat,
  useVenueToday,
} from "@/features/venue/hooks/use-venue-datetime";
import {
  daysSinceLabel,
  deriveInsights,
  monthlyActivity,
} from "../../lib/detail-derive";

const chartConfig = {
  kunjungan: { label: "Kunjungan", color: "var(--chart-1)" },
  pembayaran: { label: "Pembayaran", color: "var(--chart-2)" },
} satisfies ChartConfig;

interface StatCellProps {
  label: string;
  value: React.ReactNode;
  hint?: string;
}

function StatCell({ label, value, hint }: StatCellProps) {
  return (
    <div className="flex flex-col gap-1.5 bg-card p-6">
      <CardDescription className="text-xs font-medium">
        {label}
      </CardDescription>
      <span className="text-2xl font-semibold tabular-nums tracking-tight">
        {value}
      </span>
      {hint ? <CardDescription className="text-xs">{hint}</CardDescription> : null}
    </div>
  );
}

export function ValueHero({ customer }: { customer: Customer }) {
  const { formatDate } = useFormat();
  const today = useVenueToday();
  const insights = useMemo(
    () => deriveInsights(customer, today),
    [customer, today],
  );
  const data = useMemo(
    () => monthlyActivity(customer.bookings, customer.transactions, today),
    [customer.bookings, customer.transactions, today],
  );
  const chartData = useMemo(
    () =>
      data.map((row) => ({
        label: formatMonth(row.y, row.m),
        kunjungan: row.visits,
        pembayaran: row.payments,
      })),
    [data],
  );
  const hasActivity = chartData.some((row) => row.kunjungan > 0 || row.pembayaran > 0);

  const metaParts: string[] = [
    customer.statistics.noShows > 0
      ? `Absen ${customer.statistics.noShows}× (${Math.round(insights.noShowRatioHistorical * 100)}% dari kunjungan terjadwal)`
      : "Belum pernah absen",
    customer.statistics.lastCompletedAt
      ? `Terakhir bermain ${daysSinceLabel(customer.statistics.lastCompletedAt)} · ${formatDate(customer.statistics.lastCompletedAt)}`
      : "Belum ada kunjungan selesai",
  ];

  return (
    <Card className="overflow-hidden [--card-spacing:0]" aria-label="Nilai pelanggan">
      <div className="grid grid-cols-2 gap-px bg-border md:grid-cols-4">
        <StatCell
          label="Total pembayaran"
          value={<CountingMoney value={customer.statistics.netPayments} />}
          hint="termasuk pembayaran DP"
        />
        <StatCell
          label="Kunjungan selesai"
          value={
            <CountingNumber
              value={customer.statistics.completedBookings}
              duration={1200}
            />
          }
          hint={`${insights.visitsLast30} dalam 30 hari`}
        />
        <StatCell
          label="Rata-rata / kunjungan"
          value={
            insights.avgPerVisit === null ? (
              "—"
            ) : (
              <CountingMoney value={insights.avgPerVisit} />
            )
          }
          hint="booking selesai"
        />
        <StatCell
          label="Jeda antar kunjungan"
          value={
            insights.avgGapDays === null ? "—" : `${insights.avgGapDays} hari`
          }
          hint={
            insights.avgGapDays === null
              ? "perlu minimal 2 kunjungan"
              : "di antara kunjungan"
          }
        />
      </div>
      <p className="border-t bg-card px-6 py-3 text-sm text-muted-foreground">
        {metaParts.join(" · ")}
      </p>
      <div className="flex flex-col gap-3 border-t bg-card p-6">
        <CardDescription className="text-xs font-medium">
          Aktivitas 12 bulan terakhir
        </CardDescription>
        {hasActivity ? (
          <ChartContainer
            config={chartConfig}
            className="h-56 w-full"
            aria-label="Grafik kunjungan dan pembayaran per bulan"
          >
            <ComposedChart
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
                yAxisId="kunjungan"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={40}
                allowDecimals={false}
                domain={[0, (max: number) => (max === 0 ? 4 : Math.ceil(max * 1.1))]}
              />
              <YAxis
                yAxisId="pembayaran"
                orientation="right"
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
                          {name === "kunjungan"
                            ? chartConfig.kunjungan.label
                            : chartConfig.pembayaran.label}
                        </span>
                        <span className="ml-auto font-medium tabular-nums">
                          {name === "kunjungan"
                            ? `${value}× kunjungan`
                            : formatCurrency(Number(value))}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar
                dataKey="kunjungan"
                yAxisId="kunjungan"
                fill="var(--color-kunjungan)"
                radius={3}
                barSize={14}
                animationDuration={250}
                animationEasing="ease-out"
              />
              <Area
                dataKey="pembayaran"
                yAxisId="pembayaran"
                type="monotone"
                stroke="var(--color-pembayaran)"
                fill="var(--color-pembayaran)"
                fillOpacity={0.1}
                animationDuration={250}
                animationEasing="ease-out"
              />
            </ComposedChart>
          </ChartContainer>
        ) : (
          <div className="text-muted-foreground flex h-56 w-full items-center justify-center rounded-md border border-dashed text-sm">
            Belum ada kunjungan atau pembayaran dalam 12 bulan terakhir.
          </div>
        )}
      </div>
    </Card>
  );
}
