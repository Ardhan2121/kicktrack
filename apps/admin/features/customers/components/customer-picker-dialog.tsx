"use client";

import type { Customer } from "@repo/contracts/customers";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/dialog";
import { Button } from "@repo/ui/components/button";
import { Plus } from "lucide-react";
import { DataTable, type DataTableProps } from "@repo/ui/components/data-table";
import { DataTableToolbar } from "@repo/ui/components/data-table-toolbar";
import { formatPhoneNumberIntl } from "react-phone-number-input";

import { CustomerSegmentBadge } from "./customer-badges";
import { CustomerAvatar } from "./customer-avatar";
import { toE164 } from "../lib/phone";

interface CustomerPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customers: Customer[];
  onSelect: (customer: Customer) => void;
  onCreateNew?: () => void;
}

function buildColumns(): DataTableProps<Customer>["columns"] {
  return [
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
      header: "Pelanggan",
      cell: ({ row }) => {
        const customer = row.original;
        return (
          <div className="flex items-center gap-3">
            <CustomerAvatar name={customer.name} />
            <div className="min-w-0">
              <p className="truncate font-medium">{customer.name}</p>
              <p className="text-muted-foreground truncate text-xs">
                {customer.teamName ||
                  formatPhoneNumberIntl(toE164(customer.phone))}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      id: "segment",
      accessorFn: (customer) => customer.segment,
      header: "Segmen",
      cell: ({ row }) => (
        <CustomerSegmentBadge segment={row.original.segment} />
      ),
    },
  ];
}

const columns = buildColumns();

export function CustomerPickerDialog({
  open,
  onOpenChange,
  customers,
  onSelect,
  onCreateNew,
}: CustomerPickerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] w-[calc(100%-2rem)] flex-col gap-4 overflow-hidden sm:max-w-2xl">
        <DialogHeader className="shrink-0">
          <DialogTitle>Pilih pelanggan</DialogTitle>
          <DialogDescription>
            Cari nama, tim, atau nomor telepon, lalu pilih pelanggannya.
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <DataTable
            columns={columns}
            data={customers}
            getRowId={(row) => row.id}
            initialState={{
              columnVisibility: { search: false },
              pagination: { pageIndex: 0, pageSize: 6 },
            }}
            toolbar={(table) => (
              <DataTableToolbar
                table={table}
                searchColumn="search"
                searchPlaceholder="Cari nama, telepon, atau tim..."
                showViewOptions={false}
              />
            )}
            onRowClick={(customer) => {
              onSelect(customer);
              onOpenChange(false);
            }}
            emptyState={
              <p className="text-muted-foreground py-6 text-center text-sm">
                Pelanggan tidak ditemukan.
              </p>
            }
          />
        </div>
        {onCreateNew ? (
          <DialogFooter className="shrink-0 border-t pt-4">
            <Button type="button" variant="outline" onClick={onCreateNew}>
              <Plus data-icon="inline-start" />
              Pelanggan baru
            </Button>
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
