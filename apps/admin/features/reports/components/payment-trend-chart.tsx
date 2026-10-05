"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@repo/ui/components/chart";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { KILAS, PAYMENT_TREND } from "../data/reports-preview";

const chartConfig = {
  bersih: { label: "Pembayaran bersih", color: "var(--chart-2)" },
} satisfies ChartConfig;

export function PaymentTrendChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pembayaran bersih per tanggal transaksi</CardTitle>
        <CardDescription>Dikelompokkan per tanggal transaksi.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <ChartContainer config={chartConfig} className="h-40 w-full">
          <AreaChart accessibilityLayer data={[...PAYMENT_TREND]}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="tanggal"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              minTickGap={24}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent formatter={(value) => `Rp${value}jt`} />
              }
            />
            <Area
              type="monotone"
              dataKey="bersih"
              fill="var(--color-bersih)"
              stroke="var(--color-bersih)"
              fillOpacity={0.3}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">
            Pembayaran bersih
          </span>
          <span className="text-2xl font-semibold tracking-tight tabular-nums">
            {KILAS.bersih}
          </span>
        </div>
        <div className="flex flex-col items-end gap-1 text-xs">
          <span className="font-medium tabular-nums">
            {KILAS.payment} − {KILAS.refund}
          </span>
          <span className="text-muted-foreground">
            payment − refund · per tanggal transaksi
          </span>
        </div>
      </CardFooter>
    </Card>
  );
}
