"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  changePasswordFormSchema,
  type ChangePasswordFormValues,
  type ChangePasswordRequest,
} from "@repo/contracts/auth";
import { Button } from "@repo/ui/components/button";
import { Field, FieldError, FieldLabel } from "@repo/ui/components/field";
import { FieldGroup } from "@repo/ui/components/field";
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
import { toast } from "sonner";

import { toastApiError } from "@/lib/api/error-toast";
import { changePassword } from "@/lib/api/client";

interface ChangePasswordSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChangePasswordSheet({
  open,
  onOpenChange,
}: ChangePasswordSheetProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: ChangePasswordFormValues) {
    const payload: ChangePasswordRequest = {
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    };
    try {
      await changePassword(payload);
      toast.success("Kata sandi diperbarui.");
      reset();
      onOpenChange(false);
    } catch (error) {
      toastApiError(error, {
        fallbackMessage: "Gagal menerapkan kata sandi. Silakan coba lagi.",
      });
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Ubah kata sandi</SheetTitle>
          <SheetDescription>
            Gunakan kata sandi minimal 8 karakter. Perangkat lain akan diminta
            masuk kembali setelah kata sandi diganti.
          </SheetDescription>
        </SheetHeader>
        <form
          className="flex min-h-0 flex-1 flex-col"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="flex-1 overflow-y-auto px-6">
            <FieldGroup>
              <Field data-invalid={Boolean(errors.currentPassword)}>
                <FieldLabel htmlFor="change-password-current">
                  Kata sandi lama
                </FieldLabel>
                <Input
                  id="change-password-current"
                  type="password"
                  autoComplete="current-password"
                  autoFocus
                  aria-invalid={Boolean(errors.currentPassword)}
                  {...register("currentPassword")}
                />
                <FieldError errors={[errors.currentPassword]} />
              </Field>
              <Field data-invalid={Boolean(errors.newPassword)}>
                <FieldLabel htmlFor="change-password-new">
                  Kata sandi baru
                </FieldLabel>
                <Input
                  id="change-password-new"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.newPassword)}
                  {...register("newPassword")}
                />
                <FieldError errors={[errors.newPassword]} />
              </Field>
              <Field data-invalid={Boolean(errors.confirmPassword)}>
                <FieldLabel htmlFor="change-password-confirm">
                  Ulangi kata sandi baru
                </FieldLabel>
                <Input
                  id="change-password-confirm"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  {...register("confirmPassword")}
                />
                <FieldError errors={[errors.confirmPassword]} />
              </Field>
            </FieldGroup>
          </div>
          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              <Save data-icon="inline-start" />
              Simpan kata sandi
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
