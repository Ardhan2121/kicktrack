import {
  reportResponseSchema,
  type ReportResponse,
} from "@repo/contracts/reports";
import { venueSettingsSchema } from "@repo/contracts/venue";
import type { Metadata } from "next";

import { ReportsPage } from "@/features/reports/components/reports-page";
import { todayDateString } from "@/lib/datetime";
import { requestServer } from "@/lib/api/server";
import { requirePagePermission } from "@/lib/auth/page-guard";

export const metadata: Metadata = {
  title: "Laporan",
  description:
    "Analitik periode venue: booking, pembayaran, lapangan, dan pelanggan.",
};

function shiftIsoDays(date: string, days: number): string {
  const shifted = new Date(`${date}T00:00:00.000Z`);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted.toISOString().slice(0, 10);
}

export default async function ReportsRoute() {
  await requirePagePermission("reports.view");
  const settings = await requestServer("/venue-settings", venueSettingsSchema);
  const end = todayDateString(settings.timezone);
  const start = shiftIsoDays(end, -29);
  const report: ReportResponse = await requestServer(
    `/reports?start=${start}&end=${end}`,
    reportResponseSchema,
  );

  return <ReportsPage initialReport={report} />;
}
