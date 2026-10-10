"use client";

import useSWR from "swr";
import type { VenueSettings } from "@repo/contracts/venue";

import { request } from "@/lib/api/client";

export function useVenueSettings(fallbackData?: VenueSettings) {
  const { data, error, isLoading, mutate } = useSWR<VenueSettings>(
    "/venue-settings",
    (path) => request<VenueSettings>(path),
    { fallbackData },
  );

  return { settings: data, isLoading, isError: error, mutate };
}
