"use client";

import useSWR from "swr";
import { venueSettingsSchema } from "@repo/contracts/venue";
import type { VenueSettings } from "@repo/contracts/venue";

import { request } from "@/lib/api/client";

export function useVenueSettings(fallbackData?: VenueSettings) {
  const { data, error, isLoading, mutate } = useSWR<VenueSettings>(
    "/venue-settings",
    (path) => request(path, venueSettingsSchema),
    { fallbackData },
  );

  return { settings: data, isLoading, isError: error, mutate };
}

export function useVenueSettingsRequired(): VenueSettings {
  const { settings } = useVenueSettings();
  if (!settings) {
    throw new Error("Pengaturan venue belum tersedia.");
  }
  return settings;
}
