"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  createFieldTypeSchema,
  type CreateFieldTypeInput,
  type FieldType,
} from "@repo/contracts/fields";
import { Button } from "@repo/ui/components/button";
import {
  Field,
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

interface FieldTypeFormSheetProps {
  fieldType?: FieldType;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (values: CreateFieldTypeInput) => Promise<void>;
}

export function FieldTypeFormSheet({
  fieldType,
  open,
  onOpenChange,
  onSave,
}: FieldTypeFormSheetProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateFieldTypeInput>({
    resolver: zodResolver(createFieldTypeSchema),
    defaultValues: { name: fieldType?.name ?? "" },
  });

  const isEditing = Boolean(fieldType);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{isEditing ? "Edit tipe" : "Tambah tipe"}</SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Perbarui nama kelompok lapangan."
              : "Buat kelompok untuk unit lapangan dengan tarif yang sama."}
          </SheetDescription>
        </SheetHeader>
        <form
          className="flex min-h-0 flex-1 flex-col"
          noValidate
          onSubmit={handleSubmit(async (values) => {
            await onSave(values);
            onOpenChange(false);
          })}
        >
          <div className="flex-1 overflow-y-auto px-6">
            <FieldGroup>
              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor="field-type-name">Nama tipe</FieldLabel>
                <Input
                  id="field-type-name"
                  autoFocus
                  placeholder="Contoh: Tipe A"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
                <FieldError errors={[errors.name]} />
              </Field>
            </FieldGroup>
          </div>
          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit">
              <Save data-icon="inline-start" />
              {isEditing ? "Simpan perubahan" : "Tambah tipe"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
