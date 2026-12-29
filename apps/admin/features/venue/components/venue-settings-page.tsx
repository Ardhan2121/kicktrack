"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  updateVenueSettingsSchema,
  type UpdateVenueSettingsFormValues,
  type VenueSettings,
} from "@repo/contracts/venue";
import { Button } from "@repo/ui/components/button";
import { Save } from "lucide-react";
import { memo } from "react";
import type { Control } from "react-hook-form";
import { useForm, useFormState } from "react-hook-form";
import { toast } from "sonner";

import { StaggerItem } from "@/components/reveal";
import { toastApiError } from "@/lib/api/error-toast";
import { useVenueSettings } from "@/features/venue/hooks/use-venue-settings";
import { useUpdateVenueSettings } from "@/features/venue/hooks/use-update-venue-settings";

import { DownPaymentCard } from "./down-payment-card";
import { OperatingHoursCard } from "./operating-hours-card";
import { TimezoneCard } from "./timezone-card";

interface VenueSettingsPageProps {
  initialSettings: VenueSettings;
}

export function VenueSettingsPage({ initialSettings }: VenueSettingsPageProps) {
  const { settings, mutate } = useVenueSettings(initialSettings);
  const { update, isMutating: isSubmitting } = useUpdateVenueSettings();
  const { control, handleSubmit } = useForm<UpdateVenueSettingsFormValues>({
    resolver: zodResolver(updateVenueSettingsSchema),
    defaultValues: settings ?? initialSettings,
  });

  async function saveSettings(values: UpdateVenueSettingsFormValues) {
    try {
      await update(updateVenueSettingsSchema.parse(values));
      await mutate();
      toast.success("Pengaturan venue disimpan.");
    } catch (error) {
      toastApiError(error, {
        overrides: {
          FORBIDDEN: "Hanya owner yang dapat mengubah pengaturan.",
        },
      });
    }
  }

  return (
    <form
      id="venue-settings-form"
      className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6"
      noValidate
      onSubmit={handleSubmit(saveSettings)}
    >
      <StaggerItem delay={0.05}>
        <VenueSettingsHeader control={control} isSubmitting={isSubmitting} />
      </StaggerItem>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <StaggerItem delay={0.17} className="lg:col-span-2">
          <OperatingHoursCard control={control} />
        </StaggerItem>

        <StaggerItem delay={0.29} className="flex flex-col gap-6">
          <DownPaymentCard control={control} />
          <TimezoneCard control={control} />
        </StaggerItem>
      </div>
    </form>
  );
}

interface VenueSettingsHeaderProps {
  control: Control<UpdateVenueSettingsFormValues>;
  isSubmitting: boolean;
}

/* Satu-satunya yang peduli isDirty, jadi subscribe di sini — page tidak
   ikut re-render tiap ada ketikan. */
const VenueSettingsHeader = memo(function VenueSettingsHeader({
  control,
  isSubmitting,
}: VenueSettingsHeaderProps) {
  const { isDirty } = useFormState({ control });

  return (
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
      <Button type="submit" disabled={!isDirty || isSubmitting}>
        <Save data-icon="inline-start" />
        Simpan perubahan
      </Button>
    </section>
  );
});
