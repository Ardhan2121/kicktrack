"use client";

import { PageSection } from "@/components/page-section";
import { useFormat } from "@/features/venue/hooks/use-venue-datetime";
import type { ReportResponse } from "@repo/contracts/reports";

import { CustomerSegmentCard } from "./customer-segment-card";
import { FieldPerformanceTable } from "./field-performance-table";
import { OutstandingTable } from "./outstanding-table";
import { PeriodTrendChart } from "./period-trend-chart";
import { ReportDateRange } from "./report-date-range";
import { ReportKpiCards } from "./report-kpi-cards";

import { useReports } from "../hooks/use-reports";

interface ReportsPageProps {
  initialReport: ReportResponse;
}

export function ReportsPage({ initialReport }: ReportsPageProps) {
  const { report, range, setRange, isValidating } = useReports(initialReport);
  const { formatDate } = useFormat();

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-8">
      <section className="flex flex-col gap-1">
        <p className="text-primary text-sm font-medium">
          {formatDate(report.range.start, "medium")} –{" "}
          {formatDate(report.range.end, "medium")}
          {isValidating ? " · Memperbarui…" : ""}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Laporan venue
        </h1>
      </section>

      <PageSection
        title="Ikhtisar"
        action={<ReportDateRange range={range} onChange={setRange} />}
      >
        <ReportKpiCards
          summary={report.summary}
          fieldCount={report.fieldRows.length}
        />
      </PageSection>

      <PageSection title="Tren periode">
        <PeriodTrendChart trend={report.trend} />
      </PageSection>

      <PageSection
        title="Lapangan & pelanggan"
        description="Revenue lapangan dihitung berdasarkan tanggal bermain, segmen hanya dari booking selesai."
      >
        <div className="grid gap-4 xl:grid-cols-12">
          <FieldPerformanceTable rows={report.fieldRows} />
          <CustomerSegmentCard
            segments={report.segments}
            customerTotal={report.customerTotal}
            topCustomers={report.topCustomers}
            repeatCustomers={report.repeatCustomers}
          />
        </div>
      </PageSection>

      <PageSection title="Tagihan">
        <OutstandingTable rows={report.outstandingRows} />
      </PageSection>
    </div>
  );
}
