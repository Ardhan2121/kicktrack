"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  createFieldUnitSchema,
  type CreateFieldUnitInput,
  type FieldType,
  type FieldUnit,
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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/components/sheet";
import { Save } from "lucide-react";
import { Controller, useForm } from "react-hook-form";

interface FieldUnitFormSheetProps {
  fieldUnit?: FieldUnit;
  fieldTypes: FieldType[];
  initialFieldTypeId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (values: CreateFieldUnitInput) => Promise<void>;
}

export function FieldUnitFormSheet({
  fieldUnit,
  fieldTypes,
  initialFieldTypeId,
  open,
  onOpenChange,
  onSave,
}: FieldUnitFormSheetProps) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateFieldUnitInput>({
    resolver: zodResolver(createFieldUnitSchema),
    defaultValues: {
      name: fieldUnit?.name ?? "",
      fieldTypeId: fieldUnit?.fieldTypeId ?? initialFieldTypeId ?? "",
    },
  });

  const isEditing = Boolean(fieldUnit);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{isEditing ? "Edit unit" : "Tambah unit"}</SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Perbarui nama dan tipe unit lapangan."
              : "Tambahkan lapangan fisik yang memiliki jadwal sendiri."}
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
                <FieldLabel htmlFor="field-unit-name">Nama unit</FieldLabel>
                <Input
                  id="field-unit-name"
                  autoFocus
                  placeholder="Contoh: A1"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
                <FieldError errors={[errors.name]} />
              </Field>
              <Field data-invalid={Boolean(errors.fieldTypeId)}>
                <FieldLabel htmlFor="field-unit-type">Tipe lapangan</FieldLabel>
                <Controller
                  control={control}
                  name="fieldTypeId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="field-unit-type"
                        className="w-full"
                        aria-invalid={Boolean(errors.fieldTypeId)}
                      >
                        <SelectValue placeholder="Pilih tipe lapangan" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {fieldTypes.map((fieldType) => (
                            <SelectItem key={fieldType.id} value={fieldType.id}>
                              {fieldType.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.fieldTypeId]} />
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
              {isEditing ? "Simpan perubahan" : "Tambah unit"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
