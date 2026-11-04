"use client";

import type {
  CreateEmployeeInput,
  Employee,
  UpdateEmployeeInput,
} from "@repo/contracts/employees";
import { Button } from "@repo/ui/components/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { StaggerItem } from "@/components/reveal";
import { toastApiError } from "@/lib/api/error-toast";
import { useEmployees } from "@/features/employees/hooks/use-employees";
import { useEmployeeMutations } from "@/features/employees/hooks/use-employee-mutations";

import { EmployeeFormSheet } from "./employee-form-sheet";
import { EmployeeStatusDialog } from "./employee-status-dialog";
import { EmployeesTable } from "./employees-table";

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

  const employeeErrorOptions = {
    overrides: {
      FORBIDDEN: "Hanya owner yang dapat mengelola karyawan.",
    },
    onCode: { EMPLOYEE_NOT_FOUND: () => void mutate() },
  };

  async function createEmployee(values: CreateEmployeeInput) {
    try {
      await persistEmployee(undefined, values);
      toast.success("Karyawan ditambahkan.");
    } catch (error) {
      toastApiError(error, employeeErrorOptions);
      throw error;
    }
  }

  async function updateEmployee(values: UpdateEmployeeInput) {
    if (!selectedEmployee) return;
    try {
      await persistEmployee(selectedEmployee.id, values);
      toast.success("Karyawan diperbarui.");
    } catch (error) {
      toastApiError(error, employeeErrorOptions);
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
      toastApiError(error, employeeErrorOptions);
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

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <StaggerItem delay={0.05}>
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1">
            <p className="text-primary text-sm font-medium">
              Akses operasional
            </p>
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
      </StaggerItem>

      <StaggerItem delay={0.17}>
        <EmployeesTable
          employees={employees}
          onEdit={editEmployee}
          onStatusChange={changeEmployeeStatus}
        />
      </StaggerItem>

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
