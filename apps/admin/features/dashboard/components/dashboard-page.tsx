import { Button } from "@repo/ui/components/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { TodayKpiCards } from "./today-kpi-cards";
import { TodaySchedule } from "./today-schedule";
import { TODAY_LABEL } from "../data/dashboard-preview";

export function DashboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <p className="text-primary text-sm font-medium">{TODAY_LABEL}</p>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Dashboard
          </h1>
          <p className="text-muted-foreground text-sm">
            Aktivitas venue hari ini.
          </p>
        </div>
        <Button asChild>
          <Link href="/bookings/new">
            <Plus data-icon="inline-start" />
            Buat Booking
          </Link>
        </Button>
      </section>

      <TodayKpiCards />

      <TodaySchedule />
    </div>
  );
}
