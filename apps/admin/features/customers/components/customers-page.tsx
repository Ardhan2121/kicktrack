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
import { toast } from "sonner";
import { formatPhoneNumberIntl } from "react-phone-number-input";

import { ApiError } from "@/lib/api/shared";
import { useCustomers } from "@/features/customers/hooks/use-customers";
import { useCustomerMutations } from "@/features/customers/hooks/use-customer-mutations";

import { CustomerSegmentBadge, CustomerStatusBadge } from "./customer-badges";
import { CustomerFormSheet } from "./customer-form-sheet";
import { toE164 } from "../lib/phone";
import {
  CUSTOMER_SEGMENT_OPTIONS,
  CUSTOMER_STATUS_OPTIONS,
  CUSTOMER_TABLE_COLUMN_LABELS,
} from "../constants/customer-labels";

interface CustomersPageProps {
  initialCustomers: Customer[];
}

export function CustomersPage({ initialCustomers }: CustomersPageProps) {
  const { customers: liveCustomers, mutate } = useCustomers(initialCustomers);
  const { saveCustomer: persistCustomer } = useCustomerMutations();
  const customers = liveCustomers ?? initialCustomers;
  const [selectedCustomer, setSelectedCustomer] = useState<Customer>();
  const [formOpen, setFormOpen] = useState(false);

  function toastCustomerError(error: unknown) {
    if (error instanceof ApiError && error.code === "CUSTOMER_PHONE_CONFLICT") {
      toast.error("Nomor telepon sudah dipakai pelanggan lain.");
    } else if (
      error instanceof ApiError &&
      error.code === "CUSTOMER_NOT_FOUND"
    ) {
      toast.error("Data sudah berubah, memuat ulang daftar.");
      void mutate();
    } else if (error instanceof ApiError && error.code === "FORBIDDEN") {
      toast.error("Tidak punya akses untuk mengubah data pelanggan.");
    } else if (error instanceof ApiError) {
      toast.error(error.message);
    } else {
      toast.error("Gagal menyimpan. Silakan coba lagi.");
    }
  }

  async function saveCustomer(values: CustomerFormValues) {
    const isEditing = selectedCustomer !== undefined;
    try {
      await persistCustomer(selectedCustomer?.id, values);
      toast.success(
        isEditing ? "Pelanggan diperbarui." : "Pelanggan ditambahkan.",
      );
    } catch (error) {
      toastCustomerError(error);
      throw error;
    }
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
                formatPhoneNumberIntl(toE164(row.original.phone))}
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
              customer: CUSTOMER_TABLE_COLUMN_LABELS.customer,
              segment: CUSTOMER_TABLE_COLUMN_LABELS.segment,
              visits: CUSTOMER_TABLE_COLUMN_LABELS.visits,
              payments: CUSTOMER_TABLE_COLUMN_LABELS.payments,
              lastVisit: CUSTOMER_TABLE_COLUMN_LABELS.lastVisit,
              status: CUSTOMER_TABLE_COLUMN_LABELS.status,
            }}
          >
            <DataTableSelectFilter
              table={table}
              columnId="segment"
              options={CUSTOMER_SEGMENT_OPTIONS}
              allLabel="Semua segmen"
              ariaLabel="Filter segmen"
            />
            <DataTableSelectFilter
              table={table}
              columnId="status"
              options={CUSTOMER_STATUS_OPTIONS}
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
        open={formOpen}
        onOpenChange={changeFormOpen}
        onSave={saveCustomer}
      />
    </div>
  );
}
