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
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { BOOKING_TREND, KILAS } from "../data/reports-preview";

const chartConfig = {
  nilai: { label: "Nilai booking", color: "var(--chart-1)" },
} satisfies ChartConfig;

export function BookingTrendChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Nilai booking per tanggal bermain</CardTitle>
        <CardDescription>Dikelompokkan per tanggal bermain.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-40 w-full">
          <BarChart accessibilityLayer data={[...BOOKING_TREND]}>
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
            <Bar dataKey="nilai" fill="var(--color-nilai)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">
            Total nilai booking
          </span>
          <span className="text-2xl font-semibold tracking-tight tabular-nums">
            {KILAS.nilaiBooking}
          </span>
        </div>
        <div className="flex flex-col items-end gap-1 text-xs">
          <span className="font-medium tabular-nums">67 booking</span>
          <span className="text-muted-foreground">per tanggal bermain</span>
        </div>
      </CardFooter>
    </Card>
  );
}
