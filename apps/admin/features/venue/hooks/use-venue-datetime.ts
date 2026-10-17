"use client";

import { useMemo } from "react";

import { formatDate, formatDateTime, todayDateString } from "@/lib/datetime";

import { useVenueSettingsRequired } from "./use-venue-settings";

export function useVenueTimezone(): string {
  return useVenueSettingsRequired().timezone;
}

export function useVenueToday(): string {
  const timeZone = useVenueTimezone();
  return useMemo(() => todayDateString(timeZone), [timeZone]);
}

export function useFormat() {
  const timeZone = useVenueTimezone();
  return useMemo(
    () => ({
      formatDate: (value: string | null) => formatDate(value, timeZone),
      formatDateTime: (value: string | null) => formatDateTime(value, timeZone),
    }),
    [timeZone],
  );
}
