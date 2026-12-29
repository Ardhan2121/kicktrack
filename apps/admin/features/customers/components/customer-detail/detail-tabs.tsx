"use client";

import type { Customer } from "@repo/contracts/customers";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@repo/ui/components/button";import {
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
  EmptyTitle,
} from "@repo/ui/components/empty";
import { DatePicker } from "@repo/ui/components/date-picker";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import {
  Timeline,
  TimelineContent,
  TimelineDate,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from "@repo/ui/components/reui/timeline";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@repo/ui/components/tabs";
import { ArrowUpDown } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import {
  TransactionStatusBadge,
  TransactionTypeBadge,
} from "@/features/transactions/components/transaction-badges";
import { BOOKING_STATUS_LABELS } from "@/lib/labels";
import {
  useFormat,
  useVenueToday,
} from "@/features/venue/hooks/use-venue-datetime";
import { buildTimeline } from "../../lib/detail-derive";
import { CustomerBookingBadge } from "../customer-badges";

import { EmptyBlock } from "./detail-fallbacks";
import { HeatmapSection } from "./visit-heatmap";
import { CalendarUnitSection } from "./visit-calendar";
import { ProfileCards } from "./profile-cards";
import { FieldUsageCard, PaymentsAreaCard } from "./detail-charts";

export function DetailTabs({ customer }: { customer: Customer }) {
  return (
    <Tabs defaultValue="pola">
      <TabsList>
        <TabsTrigger value="pola">Pola Bermain</TabsTrigger>
        <TabsTrigger value="finansial">Finansial</TabsTrigger>
        <TabsTrigger value="riwayat">Riwayat Booking</TabsTrigger>
        <TabsTrigger value="profil">Profil & Catatan</TabsTrigger>
      </TabsList>
      <TabsContent value="pola">
        <PolaTab customer={customer} />
      </TabsContent>
      <TabsContent value="finansial">
        <FinanceTab customer={customer} />
      </TabsContent>
      <TabsContent value="riwayat">
        <BookingsTab customer={customer} />
      </TabsContent>
      <TabsContent value="profil">
        <ProfileTab customer={customer} />
      </TabsContent>
    </Tabs>
  );
}

function PolaTab({ customer }: { customer: Customer }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <HeatmapSection customer={customer} />
        </div>
        <FieldUsageCard customer={customer} />
      </div>
      <CalendarUnitSection customer={customer} />
    </div>
  );
}

type BookingSort = "date-desc" | "date-asc" | "total-desc" | "outstanding-desc";

function BookingsTab({ customer }: { customer: Customer }) {
  const { formatDate } = useFormat();
  const todayStr = useVenueToday();
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState<BookingSort>("date-desc");

  const rows = useMemo(() => {
    let list = [...customer.bookings];
    if (status !== "all") list = list.filter((b) => b.status === status);
    if (from) list = list.filter((b) => b.date >= from);
    if (to) list = list.filter((b) => b.date <= to);
    switch (sort) {
      case "date-asc":
        list.sort((a, b) => a.date.localeCompare(b.date));
        break;
      case "total-desc":
        list.sort((a, b) => b.total - a.total);
        break;
      case "outstanding-desc":
        list.sort((a, b) => b.outstanding - a.outstanding);
        break;
      default:
        list.sort((a, b) => b.date.localeCompare(a.date));
    }
    const upcoming = list.filter(
      (b) =>
        (b.status === "booked" || b.status === "checked-in") &&
        b.date >= todayStr,
    );
    const rest = list.filter((b) => !upcoming.includes(b));
    return [...upcoming, ...rest];
  }, [customer.bookings, status, from, to, sort, todayStr]);

  if (customer.bookings.length === 0)
    return <EmptyBlock customerId={customer.id} />;

  return (
    <div className="flex flex-col gap-3">
      <div
        className="flex flex-wrap gap-2"
        role="search"
        aria-label="Filter booking"
      >
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full sm:w-44" aria-label="Filter status">
            <SelectValue placeholder="Semua status" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">Semua status</SelectItem>
              {Object.entries(BOOKING_STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <DatePicker
          clearable
          ariaLabel="Dari tanggal"
          value={from}
          placeholder="Dari tanggal"
          onChange={(value) => setFrom(value ?? "")}
          className="sm:w-44"
        />
        <DatePicker
          clearable
          ariaLabel="Sampai tanggal"
          value={to}
          placeholder="Sampai tanggal"
          onChange={(value) => setTo(value ?? "")}
          className="sm:w-44"
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            setSort(
              sort === "date-desc"
                ? "date-asc"
                : sort === "date-asc"
                  ? "total-desc"
                  : sort === "total-desc"
                    ? "outstanding-desc"
                    : "date-desc",
            )
          }
        >
          <ArrowUpDown data-icon="inline-start" />
          {sort === "date-desc"
            ? "Terbaru"
            : sort === "date-asc"
              ? "Terlama"
              : sort === "total-desc"
                ? "Total terbesar"
                : "Sisa terbesar"}
        </Button>
      </div>
      {rows.length === 0 ? (
        <Empty className="py-8">
          <EmptyHeader>
            <EmptyTitle className="text-sm">
              Tidak ada booking yang cocok
            </EmptyTitle>
            <EmptyDescription>
              Coba ubah filter status atau rentang tanggal.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>Kode</TableHead>
                <TableHead>Jadwal</TableHead>
                <TableHead>Lapangan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Sisa</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((b) => (
                <TableRow key={b.id} className="hover:bg-muted/40">
                  <TableCell className="font-medium">
                    <Link
                      href={`/bookings/${b.id}`}
                      className="underline underline-offset-2"
                      aria-label={`Detail booking ${b.code}`}
                    >
                      {b.code}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {formatDate(b.date)} · {b.time}
                  </TableCell>
                  <TableCell className="font-sans">{b.field}</TableCell>
                  <TableCell>
                    <CustomerBookingBadge status={b.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(b.total)}
                  </TableCell>
                  <TableCell
                    className={`text-right ${b.outstanding > 0 ? "text-destructive font-semibold" : ""}`}
                  >
                    {formatCurrency(b.outstanding)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function FinanceTab({ customer }: { customer: Customer }) {
  return (
    <div className="flex flex-col gap-4">
      <PaymentsAreaCard customer={customer} />
      <Card>
        <CardHeader className="border-b">
          <CardTitle>Riwayat pembayaran</CardTitle>
          <CardDescription>Semua kwitansi, termasuk yang di-void.</CardDescription>
        </CardHeader>
        <CardContent>
          <TransactionsTab customer={customer} />
        </CardContent>
      </Card>
    </div>
  );
}

const TIMELINE_LIMIT = 10;

function TimelineFeed({ customer }: { customer: Customer }) {
  const { formatDate, formatDateTime } = useFormat();
  const all = useMemo(() => buildTimeline(customer), [customer]);
  const items = all.slice(0, TIMELINE_LIMIT);
  return (
    <div className="flex flex-col gap-4">
      <Timeline value={items.length} aria-label="Timeline aktivitas">
        {items.map((item, idx) => {
          if (item.kind === "registered") {
            return (
              <TimelineItem key="registered" step={idx + 1}>
                <TimelineHeader>
                  <TimelineDate>{formatDate(item.at)}</TimelineDate>
                  <TimelineTitle>{item.title}</TimelineTitle>
                </TimelineHeader>
                <TimelineIndicator />
                <TimelineSeparator />
                <TimelineContent>{item.description}</TimelineContent>
              </TimelineItem>
            );
          }
          if (item.kind === "booking") {
            const b = item.booking;
            return (
              <TimelineItem key={`booking-${b.id}`} step={idx + 1}>
                <TimelineHeader>
                  <TimelineDate>
                    {formatDate(b.date)} · {b.time}
                  </TimelineDate>
                  <div className="flex flex-wrap items-center gap-2">
                    <TimelineTitle>
                      {b.code} · {b.field}
                    </TimelineTitle>
                    <CustomerBookingBadge status={b.status} />
                  </div>
                </TimelineHeader>
                <TimelineIndicator />
                <TimelineSeparator />
                <TimelineContent>
                  {formatCurrency(b.total)} ·{" "}
                  {b.outstanding > 0
                    ? `sisa ${formatCurrency(b.outstanding)}`
                    : "lunas"}{" "}
                  ·{" "}
                  <Link
                    href={`/bookings/${b.id}`}
                    className="underline underline-offset-2"
                  >
                    Detail
                  </Link>
                </TimelineContent>
              </TimelineItem>
            );
          }
          return (
            <TimelineItem key={`payment-${item.id}`} step={idx + 1}>
              <TimelineHeader>
                <TimelineDate>{formatDateTime(item.at)}</TimelineDate>
                <div className="flex flex-wrap items-center gap-2">
                  <TimelineTitle>
                    Pembayaran {formatCurrency(item.amount)}
                  </TimelineTitle>
                  <TransactionStatusBadge status={item.status} />
                </div>
              </TimelineHeader>
              <TimelineIndicator />
              <TimelineSeparator />
              <TimelineContent>
                {item.receiptNumber} · {item.bookingCode}
              </TimelineContent>
            </TimelineItem>
          );
        })}
      </Timeline>
      {all.length > TIMELINE_LIMIT && (
        <p className="text-muted-foreground text-xs">
          Menampilkan {TIMELINE_LIMIT} aktivitas terbaru.
        </p>
      )}
    </div>
  );
}

function ProfileTab({ customer }: { customer: Customer }) {
  const all = buildTimeline(customer);
  return (
    <div className="flex flex-col gap-4">
      <ProfileCards customer={customer} />
      <Card>
        <CardHeader className="border-b">
          <CardTitle>Aktivitas terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          {all.length <= 1 ? (
            <p className="text-muted-foreground text-sm">
              Belum ada aktivitas; pelanggan baru terdaftar.
            </p>
          ) : (
            <TimelineFeed customer={customer} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TransactionsTab({ customer }: { customer: Customer }) {
  const { formatDateTime } = useFormat();
  if (customer.transactions.length === 0) {
    return (
      <Empty className="py-10">
        <EmptyHeader>
          <EmptyTitle className="text-sm">
            Belum ada riwayat pembayaran
          </EmptyTitle>
          <EmptyDescription>
            Pembayaran akan muncul di sini setelah booking dibayar.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  const rows = [...customer.transactions].sort(
    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
  );
  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40">
            <TableHead>Kwitansi</TableHead>
            <TableHead>Kode booking</TableHead>
            <TableHead>Waktu</TableHead>
            <TableHead>Jenis</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Nominal</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="font-medium">{t.receiptNumber}</TableCell>
              <TableCell>
                {t.bookingId ? (
                  <Link
                    href={`/bookings/${t.bookingId}`}
                    className="underline underline-offset-2"
                    aria-label={`Detail booking ${t.bookingCode}`}
                  >
                    {t.bookingCode}
                  </Link>
                ) : (
                  t.bookingCode
                )}
              </TableCell>
              <TableCell>{formatDateTime(t.createdAt)}</TableCell>
              <TableCell>
                <TransactionTypeBadge type={t.type} />
              </TableCell>
              <TableCell>
                <TransactionStatusBadge status={t.status} />
              </TableCell>
              <TableCell className="text-right">
                {formatCurrency(t.amount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
