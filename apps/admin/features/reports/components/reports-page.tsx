"use client";

import { useState } from "react";
import { BookingTrendChart } from "./booking-trend-chart";
import { CustomerSegmentCard } from "./customer-segment-card";
import { FieldPerformanceTable } from "./field-performance-table";
import { OutstandingTable } from "./outstanding-table";
import { PaymentTrendChart } from "./payment-trend-chart";
import { ReportKpiCards } from "./report-kpi-cards";
import { ReportPresetFilter } from "./report-preset-filter";
import { PRESETS, type Preset } from "../data/reports-preview";

export function ReportsPage() {
  const [preset, setPreset] = useState<Preset>("30 hari");

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <p className="text-primary text-sm font-medium">
            3 Sep – 2 Okt 2026 · preview hardcoded
          </p>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Laporan venue
          </h1>
          <p className="text-muted-foreground text-sm">
            Nilai booking ikut tanggal bermain, payment dan refund ikut tanggal
            transaksi.
          </p>
        </div>
        <ReportPresetFilter value={preset} onChange={setPreset} />
      </section>

      <ReportKpiCards />

      <section className="grid gap-4 xl:grid-cols-2">
        <BookingTrendChart />
        <PaymentTrendChart />
      </section>

      <section className="grid gap-4 xl:grid-cols-12">
        <FieldPerformanceTable />
        <CustomerSegmentCard />
      </section>

      <section>
        <OutstandingTable />
      </section>
    </div>
  );
}
