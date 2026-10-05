import { DashboardPage } from "@/features/dashboard/components/dashboard-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Aktivitas venue hari ini: jadwal, pembayaran, tagihan, dan yang perlu perhatian.",
};

export default function DashboardRoute() {
  return <DashboardPage />;
}
