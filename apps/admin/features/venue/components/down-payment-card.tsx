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
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@repo/ui/components/input-group";
import { memo } from "react";
import type { Control } from "react-hook-form";
import { Controller, useFormState } from "react-hook-form";

interface DownPaymentCardProps {
  control: Control<UpdateVenueSettingsFormValues>;
}

export const DownPaymentCard = memo(function DownPaymentCard({
  control,
}: DownPaymentCardProps) {
  /* Error dibaca sendiri dan ter-scope ke field ini — ketikan di tempat
     lain tidak me-render ulang card ini. */
  const { errors } = useFormState({
    control,
    name: "minDownPaymentPercent",
  });

  return (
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
  );
});
