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
import Link from "next/link";
import { TAGIHAN_ROWS, type TagihanRow } from "../data/reports-preview";

export function OutstandingTable({
  rows = TAGIHAN_ROWS,
}: {
  rows?: readonly TagihanRow[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sisa tagihan</CardTitle>
        <CardDescription>
          Booking dengan sisa tagihan positif — klik ID buat nagih di detail
          booking.
        </CardDescription>
      </CardHeader>
      <CardContent>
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
                    {row.id}
                  </Link>
                </TableCell>
                <TableCell>{row.customer}</TableCell>
                <TableCell className="text-muted-foreground">
                  {row.jadwal}
                </TableCell>
                <TableCell className="text-right font-medium tabular-nums">
                  {row.sisa}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell className="font-medium">Total 3 booking</TableCell>
              <TableCell />
              <TableCell />
              <TableCell className="text-right font-medium tabular-nums">
                Rp450rb
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </CardContent>
    </Card>
  );
}
