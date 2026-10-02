"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  updateVenueSettingsSchema,
  type UpdateVenueSettingsFormValues,
  type VenueSettings,
  type VenueWeekday,
} from "@repo/contracts/venue";
import { Button } from "@repo/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Field, FieldError, FieldLabel } from "@repo/ui/components/field";
import { Input } from "@repo/ui/components/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@repo/ui/components/input-group";
import { Switch } from "@repo/ui/components/switch";
import { Check, Save } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

interface VenueSettingsPageProps {
  initialSettings: VenueSettings;
}

const weekdayLabels: Record<VenueWeekday, string> = {
  senin: "Senin",
  selasa: "Selasa",
  rabu: "Rabu",
  kamis: "Kamis",
  jumat: "Jumat",
  sabtu: "Sabtu",
  minggu: "Minggu",
};

export function VenueSettingsPage({ initialSettings }: VenueSettingsPageProps) {
  const [saved, setSaved] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm<UpdateVenueSettingsFormValues>({
    resolver: zodResolver(updateVenueSettingsSchema),
    defaultValues: initialSettings,
  });

  const operatingHours = watch("operatingHours");

  function saveSettings(values: UpdateVenueSettingsFormValues) {
    setSaved(true);
    reset(values);
  }

  const showSaved = saved && !isDirty;

  return (
    <form
      id="venue-settings-form"
      className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6"
      noValidate
      onSubmit={handleSubmit(saveSettings)}
    >
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <p className="text-primary text-sm font-medium">
            Konfigurasi operasional
          </p>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Venue
          </h1>
          <p className="text-muted-foreground text-sm">
            Atur jam operasional dan minimal DP untuk booking baru.
          </p>
        </div>
        <Button type="submit" disabled={!isDirty}>
          {showSaved ? (
            <Check data-icon="inline-start" />
          ) : (
            <Save data-icon="inline-start" />
          )}
          {showSaved ? "Tersimpan" : "Simpan perubahan"}
        </Button>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Jam operasional</CardTitle>
            <CardDescription>
              Tentukan waktu buka venue untuk setiap hari.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              {operatingHours.map((hour, index) => {
                const openError = errors.operatingHours?.[index]?.openTime;
                const closeError = errors.operatingHours?.[index]?.closeTime;
                const hasError = Boolean(openError ?? closeError);

                return (
                  <div
                    key={hour.day}
                    className="flex flex-col gap-3 border-b py-3 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center justify-between gap-4 sm:w-44 sm:justify-start">
                      <span className="text-sm font-medium">
                        {weekdayLabels[hour.day]}
                      </span>
                      <Controller
                        control={control}
                        name={`operatingHours.${index}.isOpen`}
                        render={({ field }) => (
                          <Switch
                            id={`venue-${hour.day}-open`}
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            aria-label={`${weekdayLabels[hour.day]} buka`}
                          />
                        )}
                      />
                    </div>
                    <Field
                      data-invalid={hasError}
                      className={
                        hour.isOpen
                          ? "flex flex-row items-center gap-2"
                          : "flex flex-row items-center gap-2 opacity-50"
                      }
                    >
                      <FieldLabel
                        htmlFor={`venue-${hour.day}-open-time`}
                        className="sr-only"
                      >
                        Jam buka {weekdayLabels[hour.day]}
                      </FieldLabel>
                      <Input
                        id={`venue-${hour.day}-open-time`}
                        type="time"
                        disabled={!hour.isOpen}
                        aria-invalid={hasError}
                        {...register(`operatingHours.${index}.openTime`)}
                      />
                      <span className="text-muted-foreground text-sm">
                        sampai
                      </span>
                      <FieldLabel
                        htmlFor={`venue-${hour.day}-close-time`}
                        className="sr-only"
                      >
                        Jam tutup {weekdayLabels[hour.day]}
                      </FieldLabel>
                      <Input
                        id={`venue-${hour.day}-close-time`}
                        type="time"
                        disabled={!hour.isOpen}
                        aria-invalid={hasError}
                        {...register(`operatingHours.${index}.closeTime`)}
                      />
                      <FieldError errors={[openError, closeError]} />
                    </Field>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Minimal DP</CardTitle>
            <CardDescription>
              Persentase dari harga final booking.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Field data-invalid={Boolean(errors.minDownPaymentPercent)}>
              <FieldLabel htmlFor="venue-min-dp">
                Persentase minimal DP
              </FieldLabel>
              <InputGroup>
                <Controller
                  control={control}
                  name="minDownPaymentPercent"
                  render={({ field }) => (
                    <InputGroupInput
                      id="venue-min-dp"
                      type="number"
                      min={0}
                      max={100}
                      inputMode="decimal"
                      aria-invalid={Boolean(errors.minDownPaymentPercent)}
                      value={
                        typeof field.value === "number" &&
                        !Number.isNaN(field.value)
                          ? field.value
                          : ""
                      }
                      onChange={(event) =>
                        field.onChange(event.target.valueAsNumber)
                      }
                      onBlur={() => {
                        if (Number.isNaN(field.value)) field.onChange(0);
                        field.onBlur();
                      }}
                    />
                  )}
                />
                <InputGroupAddon align="inline-end">%</InputGroupAddon>
              </InputGroup>
              <p className="text-muted-foreground text-sm">
                Berlaku untuk booking baru. Booking lama tidak berubah.
              </p>
              <FieldError errors={[errors.minDownPaymentPercent]} />
            </Field>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
