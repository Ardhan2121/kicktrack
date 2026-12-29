"use client";

import type { Transaction } from "@repo/contracts/transactions";
import { DataTable, type DataTableProps } from "@repo/ui/components/data-table";
import { DataTableColumnHeader } from "@repo/ui/components/data-table-column-header";
import { DataTableSelectFilter } from "@repo/ui/components/data-table-select-filter";
import { DataTableToolbar } from "@repo/ui/components/data-table-toolbar";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@repo/ui/components/empty";
import { ReceiptText } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { StaggerItem } from "@/components/reveal";
import { toTimeZoneDateString } from "@/lib/datetime";
import { formatCurrency } from "@/lib/utils";
import { useTransactions } from "@/features/transactions/hooks/use-transactions";
import {
  useFormat,
  useVenueTimezone,
} from "@/features/venue/hooks/use-venue-datetime";

import {
  TransactionDateRangeFilter,
  type TransactionDateRange,
} from "./transaction-date-range-filter";
import {
  TransactionStatusBadge,
  TransactionTypeBadge,
} from "./transaction-badges";
import {
  TRANSACTION_STATUS_OPTIONS,
  TRANSACTION_TABLE_COLUMN_LABELS,
} from "@/lib/labels";

interface TransactionsPageProps {
  initialTransactions: Transaction[];
}

function buildColumns(
  formatDateTime: (value: string | null) => string,
  timeZone: string,
): DataTableProps<Transaction>["columns"] {
  return [
    {
      id: "search",
      accessorFn: (transaction) =>
        `${transaction.receiptNumber} ${transaction.bookingCode} ${transaction.customer.name} ${transaction.customer.teamName}`,
      enableHiding: false,
      enableSorting: false,
    },
    {
      id: "createdDate",
      accessorFn: (transaction) =>
        toTimeZoneDateString(transaction.createdAt, timeZone),
      enableHiding: false,
      enableSorting: false,
      filterFn: "inDateRange",
    },
    {
      id: "createdAt",
      accessorFn: (transaction) => new Date(transaction.createdAt).getTime(),
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Waktu" />
      ),
      cell: ({ row }) => formatDateTime(row.original.createdAt),
    },
    {
      accessorKey: "receiptNumber",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Kwitansi" />
      ),
      cell: ({ row }) => (
        <span className="font-medium">{row.original.receiptNumber}</span>
      ),
    },
    {
      accessorKey: "bookingCode",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Kode booking" />
      ),
    },
    {
      id: "customer",
      accessorFn: (transaction) => transaction.customer.name,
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
            {row.original.customer.teamName || "Tanpa nama tim"}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "type",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Jenis" />
      ),
      filterFn: "equalsString",
      cell: ({ row }) => <TransactionTypeBadge type={row.original.type} />,
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Status" />
      ),
      filterFn: "equalsString",
      cell: ({ row }) => (
        <TransactionStatusBadge status={row.original.status} />
      ),
    },
    {
      accessorKey: "amount",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Nominal" />
      ),
      cell: ({ row }) => formatCurrency(row.original.amount),
    },
  ];
}

export function TransactionsPage({
  initialTransactions,
}: TransactionsPageProps) {
  const { formatDateTime } = useFormat();
  const timeZone = useVenueTimezone();
  const columns = useMemo(
    () => buildColumns(formatDateTime, timeZone),
    [formatDateTime, timeZone],
  );
  const { transactions: liveTransactions } =
    useTransactions(initialTransactions);
  const transactions = liveTransactions ?? initialTransactions;
  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <StaggerItem delay={0.05} className="flex flex-col gap-1">
        <p className="text-primary text-sm font-medium">Keuangan operasional</p>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Transaksi
        </h1>
        <p className="text-muted-foreground text-sm">
          Pantau seluruh Payment beserta statusnya.
        </p>
      </StaggerItem>

      <StaggerItem delay={0.17}>
        <DataTable
          columns={columns}
          data={transactions}
          getRowId={(row) => row.id}
          initialState={{
            columnVisibility: { search: false, createdDate: false },
            pagination: { pageIndex: 0, pageSize: 10 },
            sorting: [{ id: "createdAt", desc: true }],
          }}
          toolbar={(table) => {
            const rangeColumn = table.getColumn("createdDate");
            const rawRange = rangeColumn?.getFilterValue();
            const range: TransactionDateRange = Array.isArray(rawRange)
              ? [
                  typeof rawRange[0] === "string" ? rawRange[0] : undefined,
                  typeof rawRange[1] === "string" ? rawRange[1] : undefined,
                ]
              : [undefined, undefined];
            return (
              <DataTableToolbar
                table={table}
                searchColumn="search"
                searchPlaceholder="Cari transaksi, booking, pelanggan, atau tim..."
                columnLabels={{
                  createdAt: TRANSACTION_TABLE_COLUMN_LABELS.createdAt,
                  receiptNumber: TRANSACTION_TABLE_COLUMN_LABELS.receiptNumber,
                  bookingCode: TRANSACTION_TABLE_COLUMN_LABELS.bookingCode,
                  customer: TRANSACTION_TABLE_COLUMN_LABELS.customer,
                  type: TRANSACTION_TABLE_COLUMN_LABELS.type,
                  status: TRANSACTION_TABLE_COLUMN_LABELS.status,
                  amount: TRANSACTION_TABLE_COLUMN_LABELS.amount,
                }}
              >
                <TransactionDateRangeFilter
                  value={range}
                  onChange={([start, end]) =>
                    rangeColumn?.setFilterValue(
                      start || end ? [start, end] : undefined,
                    )
                  }
                />
                <DataTableSelectFilter
                  table={table}
                  columnId="status"
                  options={TRANSACTION_STATUS_OPTIONS}
                  allLabel="Semua status"
                  ariaLabel="Filter status transaksi"
                />
              </DataTableToolbar>
            );
          }}
          emptyState={
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ReceiptText />
                </EmptyMedia>
                <EmptyTitle>Transaksi tidak ditemukan</EmptyTitle>
                <EmptyDescription>
                  Belum ada transaksi atau data tidak sesuai dengan filter
                  aktif.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          }
        />
      </StaggerItem>
    </div>
  );
}
