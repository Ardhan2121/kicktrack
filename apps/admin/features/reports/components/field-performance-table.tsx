import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@repo/ui/components/empty";
import { Progress } from "@repo/ui/components/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";
import { LayoutGrid } from "lucide-react";

import { formatCurrency } from "@/lib/utils";

import { toFieldRows } from "../lib/report-derive";
import type { ReportFieldRow } from "@repo/contracts/reports";

interface FieldPerformanceTableProps {
  rows: ReportFieldRow[];
}

export function FieldPerformanceTable({ rows }: FieldPerformanceTableProps) {
  const display = toFieldRows(rows);
  const totalBookings = display.reduce((sum, row) => sum + row.booking, 0);
  const totalRevenue = display.reduce((sum, row) => sum + row.revenue, 0);

  return (
    <Card className="xl:col-span-7">
      <CardHeader>
        <CardTitle>Performa lapangan</CardTitle>
        <CardDescription>Revenue per unit lapangan.</CardDescription>
      </CardHeader>
      <CardContent>
        {display.length === 0 ? (
          <Empty className="border-dashed py-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <LayoutGrid />
              </EmptyMedia>
              <EmptyTitle>Belum ada lapangan aktif</EmptyTitle>
              <EmptyDescription>
                Tambahkan unit di menu Pengaturan Lapangan untuk melihat
                performanya.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Unit</TableHead>
                <TableHead>Booking</TableHead>
                <TableHead>Okupansi</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {display.map((row) => (
                <TableRow key={row.unit}>
                  <TableCell>
                    <div className="flex min-w-0 flex-col">
                      <span className="font-medium">{row.unit}</span>
                      <span className="text-muted-foreground text-xs">
                        {row.tipe} · {row.sesi}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="tabular-nums">{row.booking}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Progress value={row.ok} className="h-2 w-24" />
                      <span className="text-xs tabular-nums">{row.ok}%</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {row.revenueLabel}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-medium">
                  Total {display.length} unit
                </TableCell>
                <TableCell className="tabular-nums">{totalBookings}</TableCell>
                <TableCell />
                <TableCell className="text-right font-medium tabular-nums">
                  {formatCurrency(totalRevenue)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
