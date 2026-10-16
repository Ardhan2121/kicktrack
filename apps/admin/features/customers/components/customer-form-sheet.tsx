"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PhoneInput } from "@/components/phone-input";
import {
  customerFormSchema,
  type Customer,
  type CustomerFormValues,
} from "@repo/contracts/customers";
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
import { Textarea } from "@repo/ui/components/textarea";
import { Save } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { useState } from "react";

import { toE164 } from "../lib/phone";

interface CustomerFormSheetProps {
  customer?: Customer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (values: CustomerFormValues) => Promise<Customer>;
}

export function CustomerFormSheet({
  customer,
  open,
  onOpenChange,
  onSave,
}: CustomerFormSheetProps) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      name: customer?.name ?? "",
      phone: customer ? toE164(customer.phone) : "",
      email: customer?.email ?? "",
      teamName: customer?.teamName ?? "",
      notes: customer?.notes ?? "",
    },
  });

  function changeOpen(nextOpen: boolean) {
    if (!nextOpen) {
      reset();
    }
    onOpenChange(nextOpen);
  }

  async function submit(values: CustomerFormValues) {
    await onSave(values);
    changeOpen(false);
  }

  const title = customer ? "Edit pelanggan" : "Tambah pelanggan";

  return (
    <Sheet open={open} onOpenChange={changeOpen}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>
            Simpan profil dan kontak pelanggan untuk proses booking berikutnya.
          </SheetDescription>
        </SheetHeader>
        <form
          className="flex min-h-0 flex-1 flex-col"
          noValidate
          onSubmit={handleSubmit(submit)}
        >
          <div className="flex-1 overflow-y-auto px-6">
            <FieldGroup>
              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor="customer-name">Nama pelanggan</FieldLabel>
                <Input
                  id="customer-name"
                  autoFocus
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
                <FieldError errors={[errors.name]} />
              </Field>
              <Field data-invalid={Boolean(errors.phone)}>
                <FieldLabel htmlFor="customer-phone">Nomor telepon</FieldLabel>
                <Controller
                  control={control}
                  name="phone"
                  render={({ field }) => (
                    <PhoneInput
                      id="customer-phone"
                      autoComplete="tel"
                      placeholder="0812 3456 7890"
                      aria-invalid={Boolean(errors.phone)}
                      {...field}
                    />
                  )}
                />
                <FieldError errors={[errors.phone]} />
              </Field>
              <Field data-invalid={Boolean(errors.email)}>
                <FieldLabel htmlFor="customer-email">Email</FieldLabel>
                <Input
                  id="customer-email"
                  type="email"
                  placeholder="nama@email.com"
                  aria-invalid={Boolean(errors.email)}
                  {...register("email")}
                />
                <FieldError errors={[errors.email]} />
              </Field>
              <Field>
                <FieldLabel htmlFor="customer-team">Nama tim</FieldLabel>
                <Input
                  id="customer-team"
                  placeholder="Opsional"
                  {...register("teamName")}
                />
              </Field>
              <Field data-invalid={Boolean(errors.notes)}>
                <FieldLabel htmlFor="customer-notes">
                  Catatan internal
                </FieldLabel>
                <Textarea
                  id="customer-notes"
                  rows={4}
                  placeholder="Preferensi atau informasi penting pelanggan"
                  aria-invalid={Boolean(errors.notes)}
                  {...register("notes")}
                />
                <FieldError errors={[errors.notes]} />
              </Field>
            </FieldGroup>
          </div>
          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => changeOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">
              <Save data-icon="inline-start" />
              Simpan pelanggan
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
