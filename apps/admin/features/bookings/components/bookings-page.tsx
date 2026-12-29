"use client";

import type { Booking } from "@repo/contracts/bookings";
import { DataTable, type DataTableProps } from "@repo/ui/components/data-table";
import { DataTableColumnHeader } from "@repo/ui/components/data-table-column-header";
import { DataTableSelectFilter } from "@repo/ui/components/data-table-select-filter";
import { DataTableToolbar } from "@repo/ui/components/data-table-toolbar";
import { Button } from "@repo/ui/components/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@repo/ui/components/empty";
import { DatePicker } from "@repo/ui/components/date-picker";
import { CalendarSearch, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { StaggerItem } from "@/components/reveal";
import { formatCurrency } from "@/lib/utils";
import { useBookings } from "@/features/bookings/hooks/use-bookings";
import { useFormat } from "@/features/venue/hooks/use-venue-datetime";

import { BookingStatusBadge } from "./booking-status-badge";
import { PaymentStatusBadge } from "./payment-status-badge";
import { getNetPayments, getPaymentStatus } from "../lib/payment-status";
import {
  BOOKING_STATUS_OPTIONS,
  BOOKING_TABLE_COLUMN_LABELS,
  PAYMENT_SETTLEMENT_LABELS,
  toOptions,
} from "@/lib/labels";

interface BookingsPageProps {
  initialBookings: Booking[];
}

const paymentStatusOptions = toOptions(PAYMENT_SETTLEMENT_LABELS);

function buildColumns(
  formatDate: (value: string | null) => string,
): DataTableProps<Booking>["columns"] {
  return [
    {
      id: "search",
      accessorFn: (booking) =>
        `${booking.code} ${booking.customer.name} ${booking.customer.teamName} ${booking.customer.phone}`,
      enableHiding: false,
      enableSorting: false,
    },
    {
      id: "date",
      accessorFn: (booking) => booking.date,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Tanggal" />
      ),
      filterFn: "equalsString",
      cell: ({ row }) => {
        const booking = row.original;
        const startTime = booking.sessions[0]?.startTime ?? "-";
        const endTime = booking.sessions.at(-1)?.endTime ?? "-";
        return (
          <div className="flex min-w-0 flex-col">
            <span className="font-medium">{formatDate(booking.date)}</span>
            <span className="text-muted-foreground text-xs">
              {startTime}-{endTime}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "code",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Kode booking" />
      ),
      cell: ({ row }) => (
        <Link
          className="font-medium hover:underline"
          href={`/bookings/${row.original.id}`}
        >
          {row.original.code}
        </Link>
      ),
    },
    {
      id: "customer",
      accessorFn: (booking) => booking.customer.name,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Pelanggan" />
      ),
      cell: ({ row }) => (
        <div className="flex min-w-0 flex-col">
          <Link
            className="font-medium hover:underline"
            href={`/customers/${row.original.customer.id}`}
          >
            {row.original.customer.name}
          </Link>
          <span className="text-muted-foreground truncate text-xs">
            {row.original.customer.teamName || row.original.customer.phone}
          </span>
        </div>
      ),
    },
    {
      id: "field",
      accessorFn: (booking) => booking.fieldUnit.name,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Lapangan" />
      ),
      cell: ({ row }) => (
        <div className="flex min-w-0 flex-col">
          <span className="font-medium">
            Lapangan {row.original.fieldUnit.name}
          </span>
          <span className="text-muted-foreground truncate text-xs">
            {row.original.fieldType.name} · {row.original.sessions.length} sesi
          </span>
        </div>
      ),
    },
    {
      accessorKey: "totalPrice",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Total" />
      ),
      cell: ({ row }) => formatCurrency(row.original.totalPrice),
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Status" />
      ),
      filterFn: "equalsString",
      cell: ({ row }) => <BookingStatusBadge status={row.original.status} />,
    },
    {
      id: "paymentStatus",
      accessorFn: (booking) => getPaymentStatus(booking),
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Pembayaran" />
      ),
      filterFn: "equalsString",
      sortFn: (rowA, rowB) =>
        getNetPayments(rowA.original) - getNetPayments(rowB.original),
      cell: ({ row }) => (
        <PaymentStatusBadge status={getPaymentStatus(row.original)} />
      ),
    },
    {
      id: "actions",
      header: "",
      enableHiding: false,
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/bookings/${row.original.id}`}>Detail</Link>
          </Button>
        </div>
      ),
    },
  ];
}

export function BookingsPage({ initialBookings }: BookingsPageProps) {
  const { formatDate } = useFormat();
  const columns = useMemo(() => buildColumns(formatDate), [formatDate]);
  const { bookings: liveBookings } = useBookings(initialBookings);
  const bookings = liveBookings ?? initialBookings;

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <StaggerItem delay={0.05}>
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1">
            <p className="text-primary text-sm font-medium">
              Operasional booking
            </p>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Booking
            </h1>
            <p className="text-muted-foreground text-sm">
              Cari booking berdasarkan pelanggan, filter tanggal dan status
              pembayaran.
            </p>
          </div>
          <Button asChild>
            <Link href="/schedule">
              <Plus data-icon="inline-start" />
              Buat booking
            </Link>
          </Button>
        </section>
      </StaggerItem>

      <StaggerItem delay={0.17}>
        <DataTable
        columns={columns}
        data={bookings}
        getRowId={(row) => row.id}
        initialState={{
          columnVisibility: { search: false },
          pagination: { pageIndex: 0, pageSize: 10 },
          sorting: [{ id: "date", desc: true }],
        }}
        toolbar={(table) => {
          const dateColumn = table.getColumn("date");
          const dateValue = dateColumn?.getFilterValue();
          return (
            <DataTableToolbar
              table={table}
              searchColumn="search"
              searchPlaceholder="Cari kode, pelanggan, tim, atau telepon..."
              columnLabels={{
                date: BOOKING_TABLE_COLUMN_LABELS.date,
                code: BOOKING_TABLE_COLUMN_LABELS.code,
                customer: BOOKING_TABLE_COLUMN_LABELS.customer,
                field: BOOKING_TABLE_COLUMN_LABELS.field,
                totalPrice: BOOKING_TABLE_COLUMN_LABELS.totalPrice,
                status: BOOKING_TABLE_COLUMN_LABELS.status,
                paymentStatus: BOOKING_TABLE_COLUMN_LABELS.paymentStatus,
              }}
            >
              <DatePicker
                clearable
                aria-label="Filter tanggal bermain"
                value={typeof dateValue === "string" ? dateValue : undefined}
                onChange={(value) =>
                  dateColumn?.setFilterValue(value ? value : undefined)
                }
                placeholder="Semua tanggal"
                className="sm:max-w-44"
              />
              <DataTableSelectFilter
                table={table}
                columnId="status"
                options={BOOKING_STATUS_OPTIONS}
                allLabel="Semua status"
                ariaLabel="Filter status booking"
              />
              <DataTableSelectFilter
                table={table}
                columnId="paymentStatus"
                options={paymentStatusOptions}
                allLabel="Semua pembayaran"
                ariaLabel="Filter status pembayaran"
              />
            </DataTableToolbar>
          );
        }}
        emptyState={
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CalendarSearch />
              </EmptyMedia>
              <EmptyTitle>Booking tidak ditemukan</EmptyTitle>
              <EmptyDescription>
                Belum ada booking atau data tidak sesuai dengan filter aktif.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      />
      </StaggerItem>
    </div>
  );
}
