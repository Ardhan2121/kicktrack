"use client";

import type { Customer, CustomerFormValues } from "@repo/contracts/customers";
import { formatCurrency, formatDateTime, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@repo/ui/components/avatar";
import { Button } from "@repo/ui/components/button";
import { DataTable, type DataTableProps } from "@repo/ui/components/data-table";
import { DataTableColumnHeader } from "@repo/ui/components/data-table-column-header";
import { DataTableSelectFilter } from "@repo/ui/components/data-table-select-filter";
import { DataTableToolbar } from "@repo/ui/components/data-table-toolbar";
import { Pencil, Plus, UserRoundSearch } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatPhoneNumberIntl } from "react-phone-number-input";

import { CustomerSegmentBadge, CustomerStatusBadge } from "./customer-badges";
import { CustomerFormSheet } from "./customer-form-sheet";
interface CustomersPageProps {
  initialCustomers: Customer[];
}

const customerSegmentOptions = [
  { label: "Baru", value: "new" },
  { label: "Aktif", value: "active" },
  { label: "Loyal", value: "loyal" },
  { label: "Pasif", value: "passive" },
] as const;

const customerStatusOptions = [
  { label: "Aktif", value: "active" },
  { label: "Nonaktif", value: "inactive" },
] as const;

export function CustomersPage({ initialCustomers }: CustomersPageProps) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer>();
  const [formOpen, setFormOpen] = useState(false);

  function saveCustomer(values: CustomerFormValues) {
    if (selectedCustomer) {
      setCustomers((current) =>
        current.map((customer) =>
          customer.id === selectedCustomer.id
            ? { ...customer, ...values }
            : customer,
        ),
      );
      return;
    }

    const customer: Customer = {
      id: `cus-${Date.now()}`,
      ...values,
      isActive: true,
      registeredAt: new Date().toISOString(),
      segment: "new",
      statistics: {
        completedBookings: 0,
        netPayments: 0,
        lastCompletedAt: null,
        noShows: 0,
      },
      preferences: {
        fieldType: "Belum tersedia",
        fieldUnit: "Belum tersedia",
        day: "Belum tersedia",
        time: "Belum tersedia",
      },
      bookings: [],
      transactions: [],
    };
    setCustomers((current) => [customer, ...current]);
  }

  function editCustomer(customer: Customer) {
    setSelectedCustomer(customer);
    setFormOpen(true);
  }

  function changeFormOpen(open: boolean) {
    setFormOpen(open);
    if (!open) setSelectedCustomer(undefined);
  }

  const columns: DataTableProps<Customer>["columns"] = [
    {
      id: "search",
      accessorFn: (customer) =>
        `${customer.name} ${customer.phone} ${customer.teamName}`,
      enableHiding: false,
      enableSorting: false,
    },
    {
      id: "customer",
      accessorFn: (customer) => customer.name,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Pelanggan" />
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback>{getInitials(row.original.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <Link
              className="font-medium hover:underline"
              href={`/customers/${row.original.id}`}
            >
              {row.original.name}
            </Link>
            <p className="text-muted-foreground truncate text-xs">
              {row.original.teamName ||
                formatPhoneNumberIntl(row.original.phone)}
            </p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "segment",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Segmen" />
      ),
      filterFn: "equalsString",
      cell: ({ row }) => (
        <CustomerSegmentBadge segment={row.original.segment} />
      ),
    },
    {
      id: "visits",
      accessorFn: (customer) => customer.statistics.completedBookings,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Kunjungan" />
      ),
      cell: ({ row }) => `${row.original.statistics.completedBookings} selesai`,
    },
    {
      id: "payments",
      accessorFn: (customer) => customer.statistics.netPayments,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Pembayaran" />
      ),
      cell: ({ row }) => formatCurrency(row.original.statistics.netPayments),
    },
    {
      id: "lastVisit",
      accessorFn: (customer) => customer.statistics.lastCompletedAt ?? "",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Terakhir" />
      ),
      cell: ({ row }) =>
        formatDateTime(row.original.statistics.lastCompletedAt),
    },
    {
      id: "status",
      accessorFn: (customer) => (customer.isActive ? "active" : "inactive"),
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Status" />
      ),
      filterFn: "equalsString",
      cell: ({ row }) => (
        <CustomerStatusBadge isActive={row.original.isActive} />
      ),
    },
    {
      id: "actions",
      header: "",
      enableHiding: false,
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => editCustomer(row.original)}
          >
            <Pencil />
            <span className="sr-only">Edit {row.original.name}</span>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/customers/${row.original.id}`}>Detail</Link>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <p className="text-primary text-sm font-medium">CRM pelanggan</p>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Pelanggan
          </h1>
          <p className="text-muted-foreground text-sm">
            Temukan pelanggan, pantau loyalitas, dan kelola kontak dalam satu
            tempat.
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus data-icon="inline-start" />
          Tambah pelanggan
        </Button>
      </section>

      <DataTable
        columns={columns}
        data={customers}
        getRowId={(row) => row.id}
        initialState={{
          columnVisibility: { search: false },
          pagination: { pageIndex: 0, pageSize: 5 },
        }}
        toolbar={(table) => (
          <DataTableToolbar
            table={table}
            searchColumn="search"
            searchPlaceholder="Cari nama, telepon, atau tim..."
            columnLabels={{
              customer: "Pelanggan",
              segment: "Segmen",
              visits: "Kunjungan",
              payments: "Pembayaran",
              lastVisit: "Kunjungan terakhir",
              status: "Status",
            }}
          >
            <DataTableSelectFilter
              table={table}
              columnId="segment"
              options={customerSegmentOptions}
              allLabel="Semua segmen"
              ariaLabel="Filter segmen"
            />
            <DataTableSelectFilter
              table={table}
              columnId="status"
              options={customerStatusOptions}
              allLabel="Semua status"
              ariaLabel="Filter status"
            />
          </DataTableToolbar>
        )}
        emptyState={
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <UserRoundSearch className="text-muted-foreground" />
            <p className="font-medium">Pelanggan tidak ditemukan</p>
            <p className="text-muted-foreground text-sm">
              Ubah kata kunci atau reset filter aktif.
            </p>
          </div>
        }
      />

      <CustomerFormSheet
        key={selectedCustomer?.id ?? "new-customer"}
        customer={selectedCustomer}
        existingPhones={customers
          .filter((customer) => customer.id !== selectedCustomer?.id)
          .map((customer) => customer.phone)}
        open={formOpen}
        onOpenChange={changeFormOpen}
        onSave={saveCustomer}
      />
    </div>
  );
}
