"use client";

import { useMemo } from "react";
import { getInitials } from "@/lib/utils";
import type { Employee } from "@repo/contracts/employees";
import { Avatar, AvatarFallback } from "@repo/ui/components/avatar";
import { Button } from "@repo/ui/components/button";
import { DataTable, type DataTableProps } from "@repo/ui/components/data-table";
import { DataTableColumnHeader } from "@repo/ui/components/data-table-column-header";
import { DataTableSelectFilter } from "@repo/ui/components/data-table-select-filter";
import { DataTableToolbar } from "@repo/ui/components/data-table-toolbar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@repo/ui/components/empty";
import {
  MoreHorizontal,
  Pencil,
  UserCheck,
  UsersRound,
  UserX,
} from "lucide-react";

import { EmployeeStatusBadge } from "./employee-status-badge";
import { useFormat } from "@/features/venue/hooks/use-venue-datetime";
import {
  EMPLOYEE_STATUS_OPTIONS,
  EMPLOYEE_TABLE_COLUMN_LABELS,
} from "../constants/employee-labels";
import { EmployeeAvatar } from "./employee-avatar";

interface EmployeesTableProps {
  employees: Employee[];
  onEdit: (employee: Employee) => void;
  onStatusChange: (employee: Employee) => void;
}

export function EmployeesTable({
  employees,
  onEdit,
  onStatusChange,
}: EmployeesTableProps) {
  const { formatDate } = useFormat();
  const columns = useMemo<DataTableProps<Employee>["columns"]>(
    () => [
      {
        id: "search",
        accessorFn: (employee) => `${employee.name} ${employee.email}`,
        enableHiding: false,
        enableSorting: false,
      },
      {
        id: "employee",
        accessorFn: (employee) => employee.name,
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Karyawan" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <EmployeeAvatar name={row.original.name} />
            <div className="min-w-0">
              <p className="truncate font-medium">{row.original.name}</p>
              <p className="text-muted-foreground truncate text-xs">
                {row.original.email}
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "createdAt",
        accessorFn: (employee) => new Date(employee.createdAt).getTime(),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Tanggal dibuat" />
        ),
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: "status",
        accessorFn: (employee) => (employee.isActive ? "active" : "inactive"),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        filterFn: "equalsString",
        cell: ({ row }) => (
          <EmployeeStatusBadge isActive={row.original.isActive} />
        ),
      },
      {
        id: "actions",
        header: "",
        enableHiding: false,
        enableSorting: false,
        cell: ({ row }) => {
          const employee = row.original;
          const StatusIcon = employee.isActive ? UserX : UserCheck;

          return (
            <div className="flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Tindakan untuk ${employee.name}`}
                  >
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuGroup>
                    <DropdownMenuItem onSelect={() => onEdit(employee)}>
                      <Pencil />
                      Edit karyawan
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant={employee.isActive ? "destructive" : "default"}
                      onSelect={() => onStatusChange(employee)}
                    >
                      <StatusIcon />
                      {employee.isActive ? "Nonaktifkan akun" : "Aktifkan akun"}
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [formatDate, onEdit, onStatusChange],
  );

  return (
    <DataTable
      columns={columns}
      data={employees}
      getRowId={(row) => row.id}
      initialState={{
        columnVisibility: { search: false },
        pagination: { pageIndex: 0, pageSize: 10 },
        sorting: [{ id: "createdAt", desc: true }],
      }}
      toolbar={(table) => (
        <DataTableToolbar
          table={table}
          searchColumn="search"
          searchPlaceholder="Cari nama atau email..."
          columnLabels={{
            employee: EMPLOYEE_TABLE_COLUMN_LABELS.employee,
            createdAt: EMPLOYEE_TABLE_COLUMN_LABELS.createdAt,
            status: EMPLOYEE_TABLE_COLUMN_LABELS.status,
          }}
        >
          <DataTableSelectFilter
            table={table}
            columnId="status"
            options={EMPLOYEE_STATUS_OPTIONS}
            allLabel="Semua status"
            ariaLabel="Filter status karyawan"
          />
        </DataTableToolbar>
      )}
      emptyState={
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <UsersRound />
            </EmptyMedia>
            <EmptyTitle>Karyawan tidak ditemukan</EmptyTitle>
            <EmptyDescription>
              Belum ada karyawan atau data tidak sesuai dengan filter aktif.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      }
    />
  );
}
