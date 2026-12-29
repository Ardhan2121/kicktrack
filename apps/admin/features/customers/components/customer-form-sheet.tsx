"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PhoneInput } from "@/components/phone-input";
import {
  customerFormSchema,
  customersSchema,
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
import { Save, UserRoundCheck } from "lucide-react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { useState } from "react";

import { request } from "@/lib/api/client";
import { ApiError } from "@/lib/api/shared";
import { normalizePhoneTo62 } from "@repo/contracts/shared/phone";
import { toE164 } from "../lib/phone";

interface CustomerFormSheetProps {
  customer?: Customer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (values: CustomerFormValues) => Promise<void>;
  onUseExisting?: (customer: { id: string; name: string }) => boolean | void;
}

export function CustomerFormSheet({
  customer,
  open,
  onOpenChange,
  onSave,
  onUseExisting,
}: CustomerFormSheetProps) {
  const {
    control,
    register,
    handleSubmit,
    reset,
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
  const [conflict, setConflict] = useState<{ id: string; name: string } | null>(
    null,
  );

  function changeOpen(nextOpen: boolean) {
    if (!nextOpen) {
      reset();
      setConflict(null);
    }
    onOpenChange(nextOpen);
  }

  async function submit(values: CustomerFormValues) {
    setConflict(null);
    try {
      await onSave(values);
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code === "CUSTOMER_PHONE_CONFLICT"
      ) {
        const found = await findCustomerByPhone(values.phone, customer?.id);
        if (found) setConflict(found);
      }
      return;
    }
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
                      onChange={(value: string) => {
                        if (conflict) setConflict(null);
                        field.onChange(value);
                      }}
                    />
                  )}
                />
                <FieldError errors={[errors.phone]} />
                {conflict ? (
                  onUseExisting ? (
                    <div
                      className="flex flex-wrap items-center justify-between gap-2"
                      role="alert"
                    >
                      <p className="text-sm">
                        Pelanggan sudah ada:{" "}
                        <span className="font-medium">{conflict.name}</span>.
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (onUseExisting(conflict) !== false) {
                            changeOpen(false);
                          }
                        }}
                      >
                        <UserRoundCheck data-icon="inline-start" />
                        Gunakan Pelanggan Ini
                      </Button>
                    </div>
                  ) : (
                    <p className="text-sm" role="alert">
                      Pelanggan sudah ada:{" "}
                      <Link
                        href={`/customers/${conflict.id}`}
                        className="font-medium underline underline-offset-2"
                      >
                        {conflict.name}
                      </Link>{" "}
                      —{" "}
                      <Link
                        href={`/customers/${conflict.id}`}
                        className="underline underline-offset-2"
                      >
                        Lihat detail
                      </Link>
                    </p>
                  )
                ) : null}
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

async function findCustomerByPhone(
  phone: string,
  excludeId?: string,
): Promise<{ id: string; name: string } | null> {
  try {
    const target = normalizePhoneTo62(phone);
    const list = await request("/customers", customersSchema);
    const found = list.find(
      (c) => normalizePhoneTo62(c.phone) === target && c.id !== excludeId,
    );
    return found ? { id: found.id, name: found.name } : null;
  } catch {
    return null;
  }
}
