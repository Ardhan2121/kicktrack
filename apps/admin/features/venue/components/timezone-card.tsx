"use client";

import type { UpdateVenueSettingsFormValues } from "@repo/contracts/venue";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Field, FieldError, FieldLabel } from "@repo/ui/components/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import { memo } from "react";
import type { Control } from "react-hook-form";
import { Controller, useFormState } from "react-hook-form";

import { indonesiaTimezoneOptions } from "@/features/venue/data/timezones";

interface TimezoneCardProps {
  control: Control<UpdateVenueSettingsFormValues>;
}

export const TimezoneCard = memo(function TimezoneCard({
  control,
}: TimezoneCardProps) {
  /* Error dibaca sendiri dan ter-scope ke field ini — ketikan di tempat
     lain tidak me-render ulang card ini. */
  const { errors } = useFormState({ control, name: "timezone" });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Zona waktu</CardTitle>
        <CardDescription>Acuan jam operasional dan laporan.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field data-invalid={Boolean(errors.timezone)}>
          <FieldLabel htmlFor="venue-timezone">Zona waktu</FieldLabel>
          <Controller
            control={control}
            name="timezone"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="venue-timezone"
                  className="w-full"
                  aria-invalid={Boolean(errors.timezone)}
                >
                  <SelectValue placeholder="Pilih zona waktu" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {indonesiaTimezoneOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[errors.timezone]} />
        </Field>
      </CardContent>
    </Card>
  );
});
