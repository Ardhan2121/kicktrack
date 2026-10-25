"use client";

import useSWR from "swr";

import { availabilityResponseSchema } from "@repo/contracts/bookings";
import type { AvailabilityResponse } from "@repo/contracts/bookings";

import { request } from "@/lib/api/client";

export interface AvailabilityParams {
  fieldTypeId: string;
  date: string;
  startTime: string;
  sessionCount: number;
}

export function useAvailability(params: AvailabilityParams | null) {
  const query =
    params &&
    params.fieldTypeId &&
    params.date &&
    params.startTime &&
    params.sessionCount >= 1
      ? `/availability?${new URLSearchParams({
          date: params.date,
          fieldTypeId: params.fieldTypeId,
          startTime: params.startTime,
          sessions: String(params.sessionCount),
        }).toString()}`
      : null;

  const { data, error, isLoading, mutate } = useSWR<AvailabilityResponse>(
    query,
    (path: string) => request(path, availabilityResponseSchema),
  );

  return { quote: data, isLoading, isError: error, retry: mutate };
}
