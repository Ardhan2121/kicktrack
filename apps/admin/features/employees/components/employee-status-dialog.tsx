"use client";

import type { Employee } from "@repo/contracts/employees";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@repo/ui/components/alert-dialog";
import { UserCheck, UserX } from "lucide-react";

interface EmployeeStatusDialogProps {
  employee?: Employee;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (employee: Employee) => Promise<void>;
}

export function EmployeeStatusDialog({
  employee,
  open,
  onOpenChange,
  onConfirm,
}: EmployeeStatusDialogProps) {
  if (!employee) return null;

  const willDeactivate = employee.isActive;
  const Icon = willDeactivate ? UserX : UserCheck;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>
            {willDeactivate ? "Nonaktifkan akun?" : "Aktifkan akun?"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {willDeactivate
              ? `${employee.name} tidak dapat login setelah akun dinonaktifkan. Riwayat aktivitasnya tetap tersimpan.`
              : `${employee.name} dapat kembali login dan menggunakan fitur operasional.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            variant={willDeactivate ? "destructive" : "default"}
            onClick={() => {
              void onConfirm(employee);
            }}
          >
            {willDeactivate ? "Nonaktifkan" : "Aktifkan"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
