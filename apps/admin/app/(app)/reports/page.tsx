import { ReportsPage } from "@/features/reports/components/reports-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Laporan",
  description:
    "Analitik periode venue: booking, pembayaran, lapangan, dan pelanggan.",
};

export default function ReportsRoute() {
  return <ReportsPage />;
}
