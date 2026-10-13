"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { FieldType } from "@repo/contracts/fields";
import {
  createPricingRuleSchema,
  type CreatePricingRuleInput,
  type PricingRule,
  type PricingRuleFormValues,
} from "@repo/contracts/pricing";
import { weekdayLabels, weekdays } from "@repo/contracts/weekdays";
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
import { ToggleGroup, ToggleGroupItem } from "@repo/ui/components/toggle-group";
import { Save } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { PriceInput } from "@/components/price-input";

import { findOverlappingPricingRule, formatPricingDays } from "../lib/pricing";

interface PricingRuleFormSheetProps {
  rule?: PricingRule;
  rules: PricingRule[];
  fieldTypes: FieldType[];
  initialFieldTypeId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (values: CreatePricingRuleInput) => Promise<void>;
}

export function PricingRuleFormSheet({
  rule,
  rules,
  fieldTypes,
  initialFieldTypeId,
  open,
  onOpenChange,
  onSave,
}: PricingRuleFormSheetProps) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PricingRuleFormValues, unknown, CreatePricingRuleInput>({
    resolver: zodResolver(createPricingRuleSchema),
    defaultValues: {
      fieldTypeId: rule?.fieldTypeId ?? initialFieldTypeId ?? "",
      days: rule?.days ?? [],
      startTime: rule?.startTime ?? "08:00",
      endTime: rule?.endTime ?? "09:00",
      pricePerSession: rule?.pricePerSession ?? 0,
    },
  });

  const isEditing = Boolean(rule);

  function changeOpen(nextOpen: boolean) {
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  }

  async function saveRule(values: CreatePricingRuleInput) {
    const conflict = findOverlappingPricingRule(rules, {
      ...values,
      id: rule?.id,
      isActive: rule?.isActive ?? true,
    });

    if (conflict) {
      setError("root", {
        message: `Tarif bertumpuk dengan aturan ${formatPricingDays(conflict.days)}, pukul ${conflict.startTime}-${conflict.endTime}.`,
      });
      return;
    }

    await onSave(values);
    changeOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={changeOpen}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{isEditing ? "Edit tarif" : "Tambah tarif"}</SheetTitle>
          <SheetDescription>
            Atur harga yang berlaku untuk setiap sesi satu jam.
          </SheetDescription>
        </SheetHeader>
        <form
          className="flex min-h-0 flex-1 flex-col"
          noValidate
          onSubmit={handleSubmit(saveRule)}
        >
          <div className="flex-1 overflow-y-auto px-6">
            <FieldGroup>
              <Field data-invalid={Boolean(errors.fieldTypeId)}>
                <FieldLabel htmlFor="pricing-field-type">
                  Tipe lapangan
                </FieldLabel>
                <Controller
                  control={control}
                  name="fieldTypeId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="pricing-field-type"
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
                              {fieldType.isActive ? "" : " (nonaktif)"}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.fieldTypeId]} />
              </Field>

              <Field data-invalid={Boolean(errors.days)}>
                <FieldLabel>Hari berlaku</FieldLabel>
                <Controller
                  control={control}
                  name="days"
                  render={({ field }) => (
                    <ToggleGroup
                      type="multiple"
                      variant="outline"
                      size="sm"
                      value={field.value.map(String)}
                      onValueChange={(days) =>
                        field.onChange(
                          weekdays.filter((day) => days.includes(String(day))),
                        )
                      }
                      aria-label="Hari berlakunya tarif"
                      aria-invalid={Boolean(errors.days)}
                      className="flex-wrap justify-start"
                    >
                      {weekdays.map((day) => (
                        <ToggleGroupItem
                          key={day}
                          value={String(day)}
                          aria-label={weekdayLabels[day].long}
                        >
                          {weekdayLabels[day].short}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  )}
                />
                <FieldDescription>
                  Pilih satu atau beberapa hari dengan harga yang sama.
                </FieldDescription>
                <FieldError errors={[errors.days]} />
              </Field>

              <FieldGroup className="grid grid-cols-2 gap-4">
                <Field data-invalid={Boolean(errors.startTime)}>
                  <FieldLabel htmlFor="pricing-start-time">
                    Jam mulai
                  </FieldLabel>
                  <Input
                    id="pricing-start-time"
                    type="time"
                    step={3600}
                    aria-invalid={Boolean(errors.startTime)}
                    {...register("startTime")}
                  />
                  <FieldError errors={[errors.startTime]} />
                </Field>
                <Field data-invalid={Boolean(errors.endTime)}>
                  <FieldLabel htmlFor="pricing-end-time">
                    Jam selesai
                  </FieldLabel>
                  <Input
                    id="pricing-end-time"
                    type="time"
                    step={3600}
                    aria-invalid={Boolean(errors.endTime)}
                    {...register("endTime")}
                  />
                  <FieldError errors={[errors.endTime]} />
                </Field>
              </FieldGroup>

              <Field data-invalid={Boolean(errors.pricePerSession)}>
                <FieldLabel htmlFor="pricing-price">Harga per sesi</FieldLabel>
                <Controller
                  control={control}
                  name="pricePerSession"
                  render={({ field }) => (
                    <PriceInput
                      id="pricing-price"
                      aria-invalid={Boolean(errors.pricePerSession)}
                      value={
                        typeof field.value === "number" &&
                        !Number.isNaN(field.value)
                          ? field.value
                          : undefined
                      }
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
                <FieldDescription>
                  Harga berlaku untuk satu sesi berdurasi satu jam.
                </FieldDescription>
                <FieldError errors={[errors.pricePerSession]} />
              </Field>
            </FieldGroup>
          </div>
          <FieldError className="px-6" errors={[errors.root]} />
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
              {isEditing ? "Simpan perubahan" : "Tambah tarif"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
