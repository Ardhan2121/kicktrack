import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";

import { CUSTOMER_SEGMENT_LABELS } from "@/lib/labels";

import { SegmentDonut } from "./segment-donut-chart";
import { TopCustomers } from "./top-customers";
import { toSegments } from "../lib/report-derive";
import type { ReportResponse } from "@repo/contracts/reports";

interface CustomerSegmentCardProps {
  segments: ReportResponse["segments"];
  customerTotal: number;
  topCustomers: ReportResponse["topCustomers"];
  repeatCustomers: number;
}

export function CustomerSegmentCard({
  segments,
  customerTotal,
  topCustomers,
  repeatCustomers,
}: CustomerSegmentCardProps) {
  return (
    <Card className="xl:col-span-5">
      <CardHeader>
        <CardTitle>Segmen pelanggan</CardTitle>
        <CardDescription>
          Segmen dinilai per akhir rentang, hanya booking selesai yang dihitung.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {customerTotal === 0 ? (
          <p className="text-muted-foreground text-sm">
            Belum ada pelanggan terdaftar.
          </p>
        ) : (
          <SegmentDonut segments={toSegments(segments)} total={customerTotal} />
        )}
        <TopCustomers topCustomers={topCustomers} repeatCustomers={repeatCustomers} />
      </CardContent>
    </Card>
  );
}
