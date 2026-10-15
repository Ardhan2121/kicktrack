"use client";

import type { UpdateVenueSettingsFormValues } from "@repo/contracts/venue";
import { weekdayLabels } from "@repo/contracts/weekdays";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Field, FieldError, FieldLabel } from "@repo/ui/components/field";
import { Switch } from "@repo/ui/components/switch";
import { memo } from "react";
import type { Control } from "react-hook-form";
import { Controller, useFormState, useWatch } from "react-hook-form";

import { OperatingHoursRangePicker } from "./operating-hours-range-picker";

interface OperatingHoursCardProps {
  control: Control<UpdateVenueSettingsFormValues>;
}

export const OperatingHoursCard = memo(function OperatingHoursCard({
  control,
}: OperatingHoursCardProps) {
  /* Subscribe di level card: ganti jam tidak merambat ke DP/timezone. */
  const operatingHours = useWatch({ control, name: "operatingHours" });

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Jam operasional</CardTitle>
        <CardDescription>
          Tentukan waktu buka venue untuk setiap hari.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-2">
          {operatingHours.map((hour, index) => (
            <OperatingHourRow
              key={hour.day}
              control={control}
              index={index}
              day={hour.day}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
});

type OperatingHourDay =
  UpdateVenueSettingsFormValues["operatingHours"][number]["day"];

interface OperatingHourRowProps {
  control: Control<UpdateVenueSettingsFormValues>;
  index: number;
  day: OperatingHourDay;
}

/* Props stabil (control/index/day tidak pernah ganti identitas), jadi baris
   lain diskip saat satu hari diubah. State baris dibaca sendiri di dalam. */
const OperatingHourRow = memo(function OperatingHourRow({
  control,
  index,
  day,
}: OperatingHourRowProps) {
  const isOpen = useWatch({
    control,
    name: `operatingHours.${index}.isOpen`,
  });
  const { errors } = useFormState({
    control,
    name: `operatingHours.${index}`,
  });
  const openError = errors.operatingHours?.[index]?.openTime;
  const closeError = errors.operatingHours?.[index]?.closeTime;
  const hasError = Boolean(openError ?? closeError);

  return (
    <div className="flex flex-col gap-3 border-b py-3 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center justify-between gap-4 sm:w-44 sm:justify-start">
        <span className="text-sm font-medium">
          {weekdayLabels[day].long}
        </span>
        <Controller
          control={control}
          name={`operatingHours.${index}.isOpen`}
          render={({ field }) => (
            <Switch
              id={`venue-${day}-open`}
              checked={field.value}
              onCheckedChange={field.onChange}
              aria-label={`${weekdayLabels[day].long} buka`}
            />
          )}
        />
      </div>
      <Field
        data-invalid={hasError}
        className={
          isOpen
            ? "flex flex-row items-center gap-2"
            : "flex flex-row items-center gap-2 opacity-50"
        }
      >
        <FieldLabel id={`venue-${day}-range-label`} className="sr-only">
          Jam operasional {weekdayLabels[day].long}
        </FieldLabel>
        <OperatingHoursRangePicker
          control={control}
          index={index}
          disabled={!isOpen}
          invalid={hasError}
          labelledBy={`venue-${day}-range-label`}
        />
        <FieldError errors={[openError, closeError]} />
      </Field>
    </div>
  );
});
