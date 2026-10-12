"use client";

import { formatDate, getInitials } from "@/lib/utils";
import type {
  CreateEmployeeInput,
  Employee,
  UpdateEmployeeInput,
} from "@repo/contracts/employees";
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
import { MoreHorizontal, Pencil, Plus, UserCheck, UsersRound, UserX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ApiError } from "@/lib/api/shared";
import { useEmployees } from "@/features/employees/hooks/use-employees";
import { useEmployeeMutations } from "@/features/employees/hooks/use-employee-mutations";

import { EmployeeFormSheet } from "./employee-form-sheet";
import { EmployeeStatusBadge } from "./employee-status-badge";
import { EmployeeStatusDialog } from "./employee-status-dialog";
import {
  EMPLOYEE_STATUS_OPTIONS,
  EMPLOYEE_TABLE_COLUMN_LABELS,
} from "../constants/employee-labels";

interface EmployeesPageProps {
  initialEmployees: Employee[];
}

export function EmployeesPage({ initialEmployees }: EmployeesPageProps) {
  const { employees: liveEmployees, mutate } = useEmployees(initialEmployees);
  const { saveEmployee: persistEmployee, changeStatus } =
    useEmployeeMutations();
  const employees = liveEmployees ?? initialEmployees;
  const [selectedEmployee, setSelectedEmployee] = useState<Employee>();
  const [statusEmployee, setStatusEmployee] = useState<Employee>();
  const [formOpen, setFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  function toastEmployeeError(error: unknown) {
    if (error instanceof ApiError && error.code === "EMPLOYEE_EMAIL_CONFLICT") {
      toast.error("Email sudah dipakai karyawan lain.");
    } else if (
      error instanceof ApiError &&
      error.code === "EMPLOYEE_NOT_FOUND"
    ) {
      toast.error("Data sudah berubah, memuat ulang daftar.");
      void mutate();
    } else if (error instanceof ApiError && error.code === "FORBIDDEN") {
      toast.error("Hanya owner yang dapat mengelola karyawan.");
    } else if (error instanceof ApiError) {
      toast.error(error.message);
    } else {
      toast.error("Gagal menyimpan. Silakan coba lagi.");
    }
  }

  async function createEmployee(values: CreateEmployeeInput) {
    try {
      await persistEmployee(undefined, values);
      toast.success("Karyawan ditambahkan.");
    } catch (error) {
      toastEmployeeError(error);
      throw error;
    }
  }

  async function updateEmployee(values: UpdateEmployeeInput) {
    if (!selectedEmployee) return;
    try {
      await persistEmployee(selectedEmployee.id, values);
      toast.success("Karyawan diperbarui.");
    } catch (error) {
      toastEmployeeError(error);
      throw error;
    }
  }

  async function confirmStatusChange(employee: Employee) {
    try {
      await changeStatus(employee.id, !employee.isActive);
      toast.success(
        employee.isActive ? "Akun dinonaktifkan." : "Akun diaktifkan.",
      );
      setStatusOpen(false);
      setStatusEmployee(undefined);
    } catch (error) {
      toastEmployeeError(error);
      throw error;
    }
  }

  function editEmployee(employee: Employee) {
    setSelectedEmployee(employee);
    setFormOpen(true);
  }

  function changeEmployeeStatus(employee: Employee) {
    setStatusEmployee(employee);
    setStatusOpen(true);
  }

  function changeFormOpen(open: boolean) {
    setFormOpen(open);
    if (!open) setSelectedEmployee(undefined);
  }

  function changeStatusOpen(open: boolean) {
    setStatusOpen(open);
    if (!open) setStatusEmployee(undefined);
  }

  const columns: DataTableProps<Employee>["columns"] = [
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
          <Avatar>
            <AvatarFallback>{getInitials(row.original.name)}</AvatarFallback>
          </Avatar>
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
                  <DropdownMenuItem onSelect={() => editEmployee(employee)}>
                    <Pencil />
                    Edit karyawan
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant={employee.isActive ? "destructive" : "default"}
                    onSelect={() => changeEmployeeStatus(employee)}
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
  ];

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <p className="text-primary text-sm font-medium">Akses operasional</p>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Karyawan
          </h1>
          <p className="text-muted-foreground text-sm">
            Kelola akun karyawan yang dapat mengakses operasional KickTrack.
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus data-icon="inline-start" />
          Tambah karyawan
        </Button>
      </section>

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

      <EmployeeFormSheet
        key={selectedEmployee?.id ?? "new-employee"}
        employee={selectedEmployee}
        open={formOpen}
        onOpenChange={changeFormOpen}
        onCreate={createEmployee}
        onUpdate={updateEmployee}
      />

      <EmployeeStatusDialog
        employee={statusEmployee}
        open={statusOpen}
        onOpenChange={changeStatusOpen}
        onConfirm={confirmStatusChange}
      />
    </div>
  );
}
