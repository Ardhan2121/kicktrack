"use client";

import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";

import { useFormat } from "@/features/venue/hooks/use-venue-datetime";
import { formatCurrency } from "@/lib/utils";

import type { ReportOutstandingRow } from "@repo/contracts/reports";

interface OutstandingTableProps {
  rows: ReportOutstandingRow[];
}

export function OutstandingTable({ rows }: OutstandingTableProps) {
  const { formatDate } = useFormat();
  const total = rows.reduce((sum, row) => sum + row.outstanding, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sisa tagihan</CardTitle>
        <CardDescription>
          Booking dalam rentang dengan sisa tagihan — klik kode booking untuk
          menagih di halaman detail.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            Semua booking dalam rentang ini sudah lunas.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Booking</TableHead>
                <TableHead>Pelanggan</TableHead>
                <TableHead>Jadwal</TableHead>
                <TableHead className="text-right">Sisa</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <Link
                      className="font-medium hover:underline"
                      href={`/bookings/${row.id}`}
                    >
                      {row.code}
                    </Link>
                  </TableCell>
                  <TableCell>{row.customerName}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(row.date)} · {row.time}
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatCurrency(row.outstanding)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-medium">
                  Total {rows.length} booking
                </TableCell>
                <TableCell />
                <TableCell />
                <TableCell className="text-right font-medium tabular-nums">
                  {formatCurrency(total)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
