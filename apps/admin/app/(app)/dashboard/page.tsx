import { dashboardResponseSchema } from "@repo/contracts/dashboard";
import type { Metadata } from "next";

import { DashboardPage } from "@/features/dashboard/components/dashboard-page";
import { requestServer } from "@/lib/api/server";
import { requirePagePermission } from "@/lib/auth/page-guard";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Aktivitas venue hari ini: jadwal, pembayaran, tagihan, dan yang perlu perhatian.",
};

export default async function DashboardRoute() {
  await requirePagePermission("dashboard.view");
  const dashboard = await requestServer("/dashboard", dashboardResponseSchema);

  return <DashboardPage initialDashboard={dashboard} />;
}
