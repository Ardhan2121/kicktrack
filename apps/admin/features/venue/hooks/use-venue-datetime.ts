"use client";

import { useEffect, useMemo, useState } from "react";

import {
  formatDate,
  formatDateTime,
  nowParts,
  todayDateString,
  type DateFormatType,
  type DateTimeParts,
} from "@/lib/datetime";

import { useVenueSettingsRequired } from "./use-venue-settings";

export function useVenueTimezone(): string {
  return useVenueSettingsRequired().timezone;
}

export function useVenueToday(): string {
  const timeZone = useVenueTimezone();
  return useMemo(() => todayDateString(timeZone), [timeZone]);
}

export function useVenueNow(): DateTimeParts | null {
  const timeZone = useVenueTimezone();
  const [now, setNow] = useState<DateTimeParts | null>(null);

  useEffect(() => {
    const update = () => setNow(nowParts(timeZone));
    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, [timeZone]);

  return now;
}

export function useFormat() {
  const timeZone = useVenueTimezone();
  return useMemo(
    () => ({
      formatDate: (value: string | null, formatType: DateFormatType = "medium") =>
        formatDate(value, formatType, timeZone),
      formatDateTime: (value: string | null) => formatDateTime(value, timeZone),
    }),
    [timeZone],
  );
}
