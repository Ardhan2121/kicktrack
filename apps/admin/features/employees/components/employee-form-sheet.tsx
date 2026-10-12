"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  createEmployeeSchema,
  updateEmployeeSchema,
  type CreateEmployeeInput,
  type Employee,
  type UpdateEmployeeInput,
} from "@repo/contracts/employees";
import { Button } from "@repo/ui/components/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@repo/ui/components/field";
import { Input } from "@repo/ui/components/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/components/sheet";
import { Save } from "lucide-react";
import { useForm } from "react-hook-form";

interface EmployeeFormSheetProps {
  employee?: Employee;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (values: CreateEmployeeInput) => Promise<void>;
  onUpdate: (values: UpdateEmployeeInput) => Promise<void>;
}

interface EmployeeFormProps {
  onCancel: () => void;
}

export function EmployeeFormSheet({
  employee,
  open,
  onOpenChange,
  onCreate,
  onUpdate,
}: EmployeeFormSheetProps) {
  const title = employee ? "Edit karyawan" : "Tambah karyawan";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>
            {employee
              ? "Perbarui identitas yang digunakan karyawan untuk mengakses KickTrack."
              : "Buat akun baru untuk membantu operasional venue."}
          </SheetDescription>
        </SheetHeader>
        {employee ? (
          <UpdateEmployeeForm
            employee={employee}
            onCancel={() => onOpenChange(false)}
            onSave={async (values) => {
              await onUpdate(values);
              onOpenChange(false);
            }}
          />
        ) : (
          <CreateEmployeeForm
            onCancel={() => onOpenChange(false)}
            onSave={async (values) => {
              await onCreate(values);
              onOpenChange(false);
            }}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function CreateEmployeeForm({
  onCancel,
  onSave,
}: EmployeeFormProps & {
  onSave: (values: CreateEmployeeInput) => Promise<void>;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateEmployeeInput>({
    resolver: zodResolver(createEmployeeSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      noValidate
      onSubmit={handleSubmit(async (values) => {
        await onSave(values);
        reset();
      })}
    >
      <div className="flex-1 overflow-y-auto px-6">
        <FieldGroup>
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="employee-create-name">Nama lengkap</FieldLabel>
            <Input
              id="employee-create-name"
              autoFocus
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
            <FieldError errors={[errors.name]} />
          </Field>
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="employee-create-email">Email</FieldLabel>
            <Input
              id="employee-create-email"
              type="email"
              autoComplete="email"
              placeholder="nama@kicktrack.id"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>
          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel htmlFor="employee-create-password">
              Kata sandi awal
            </FieldLabel>
            <Input
              id="employee-create-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            <FieldDescription>
              Berikan kata sandi ini kepada karyawan melalui saluran yang aman.
            </FieldDescription>
            <FieldError errors={[errors.password]} />
          </Field>
        </FieldGroup>
      </div>
      <EmployeeFormFooter onCancel={onCancel} label="Tambah karyawan" />
    </form>
  );
}

function UpdateEmployeeForm({
  employee,
  onCancel,
  onSave,
}: EmployeeFormProps & {
  employee: Employee;
  onSave: (values: UpdateEmployeeInput) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateEmployeeInput>({
    resolver: zodResolver(updateEmployeeSchema),
    defaultValues: { name: employee.name, email: employee.email },
  });

  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      noValidate
      onSubmit={handleSubmit(onSave)}
    >
      <div className="flex-1 overflow-y-auto px-6">
        <FieldGroup>
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="employee-update-name">Nama lengkap</FieldLabel>
            <Input
              id="employee-update-name"
              autoFocus
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
            <FieldError errors={[errors.name]} />
          </Field>
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="employee-update-email">Email</FieldLabel>
            <Input
              id="employee-update-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>
        </FieldGroup>
      </div>
      <EmployeeFormFooter onCancel={onCancel} label="Simpan perubahan" />
    </form>
  );
}

function EmployeeFormFooter({
  onCancel,
  label,
}: {
  onCancel: () => void;
  label: string;
}) {
  return (
    <SheetFooter>
      <Button type="button" variant="outline" onClick={onCancel}>
        Batal
      </Button>
      <Button type="submit">
        <Save data-icon="inline-start" />
        {label}
      </Button>
    </SheetFooter>
  );
}
