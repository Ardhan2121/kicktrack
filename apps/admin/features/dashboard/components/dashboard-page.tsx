"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { Button } from "@repo/ui/components/button";

import { PageSection } from "@/components/page-section";
import { StaggerItem } from "@/components/reveal";
import type { DashboardResponse } from "@repo/contracts/dashboard";

import {
  useFormat,
  useVenueToday,
} from "@/features/venue/hooks/use-venue-datetime";
import { BOOKING_STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

import { useDashboard } from "../hooks/use-dashboard";
import { DashboardKpiCards } from "./dashboard-kpi-cards";
import { DashboardTimeline } from "./dashboard-timeline";
import { NextUpBooking } from "./next-up-booking";
import { PendingPayments } from "./pending-payments";

const LEGEND_ITEMS: Array<{
  status: keyof typeof BOOKING_STATUS_LABELS;
  className: string;
}> = [
  { status: "checked-in", className: "bg-(--chart-1)" },
  { status: "booked", className: "bg-(--chart-2)" },
  { status: "completed", className: "bg-muted border border-border" },
  { status: "no-show", className: "bg-destructive/40" },
  { status: "cancelled", className: "bg-muted border border-border" },
];

interface DashboardPageProps {
  initialDashboard: DashboardResponse;
}

export function DashboardPage({ initialDashboard }: DashboardPageProps) {
  const { dashboard, isValidating } = useDashboard(initialDashboard);
  const today = useVenueToday();
  const { formatDate } = useFormat();
  const dateLabel = formatDate(dashboard.date, "fullWeekday") ||
    formatDate(today, "fullWeekday");

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-8">
      <StaggerItem delay={0.05}>
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1">
            <p className="text-primary text-sm font-medium">
              {dateLabel}
              {isValidating ? " · Memperbarui…" : ""}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Dashboard
            </h1>
            <p className="text-muted-foreground text-sm">
              Ringkasan aktivitas dan performa venue hari ini.
            </p>
          </div>
          <Button asChild>
            <Link href="/schedule">
              <Plus data-icon="inline-start" />
              Buat Booking
            </Link>
          </Button>
        </section>
      </StaggerItem>

      <StaggerItem delay={0.17}>
        <PageSection
          title="Ikhtisar"
          description="Data diperbarui secara bertahap hingga akhir hari."
        >
          <DashboardKpiCards summary={dashboard.summary} />
        </PageSection>
      </StaggerItem>

      <StaggerItem delay={0.29}>
        <PageSection
          title="Jadwal hari ini"
          description="Klik blok untuk membuka detail booking."
          action={
            <div className="flex flex-wrap items-center gap-3">
              {LEGEND_ITEMS.map((item) => (
                <span
                  key={item.status}
                  className="text-muted-foreground flex items-center gap-1.5 text-xs"
                >
                  <span
                    className={cn("size-2.5 rounded-full", item.className)}
                    aria-hidden
                  />
                  {BOOKING_STATUS_LABELS[item.status]}
                </span>
              ))}
            </div>
          }
        >
          <DashboardTimeline timeline={dashboard.timeline} />
        </PageSection>
      </StaggerItem>

      <StaggerItem delay={0.41}>
        <PageSection title="Perlu Tindakan">
          <div className="grid gap-4 xl:grid-cols-12">
            <StaggerItem delay={0.61} className="xl:col-span-7">
              <PendingPayments rows={dashboard.pendingPayments} />
            </StaggerItem>
            <StaggerItem delay={0.73} className="xl:col-span-5">
              <NextUpBooking nextUp={dashboard.nextUp} />
            </StaggerItem>
          </div>
        </PageSection>
      </StaggerItem>
    </div>
  );
}
