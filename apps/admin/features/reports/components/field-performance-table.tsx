import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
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
import { FIELD_ROWS, type FieldRow } from "../data/reports-preview";

export function FieldPerformanceTable({
  rows = FIELD_ROWS,
}: {
  rows?: readonly FieldRow[];
}) {
  return (
    <Card className="xl:col-span-7">
      <CardHeader>
        <CardTitle>Performa lapangan</CardTitle>
        <CardDescription>
          Dikelompokkan per unit, revenue ikut tanggal bermain.
        </CardDescription>
      </CardHeader>
      <CardContent>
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
            {rows.map((row) => (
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
                  {row.revenue}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell className="font-medium">Total 5 unit</TableCell>
              <TableCell className="tabular-nums">67</TableCell>
              <TableCell />
              <TableCell className="text-right font-medium tabular-nums">
                Rp11,2jt
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </CardContent>
    </Card>
  );
}
