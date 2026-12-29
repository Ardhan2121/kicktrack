"use client";

import useSWR from "swr";

import { scheduleDataSchema } from "@repo/contracts/schedule";
import type { ScheduleData } from "@repo/contracts/schedule";

import { request } from "@/lib/api/client";

export interface ScheduleParams {
  date: string;
  fieldTypeId?: string;
}

export function useSchedule(params: ScheduleParams | null) {
  const query =
    params && params.date
      ? `/schedule?${new URLSearchParams({
          date: params.date,
          ...(params.fieldTypeId ? { fieldTypeId: params.fieldTypeId } : {}),
        }).toString()}`
      : null;

  const { data, error, isLoading, mutate } = useSWR<ScheduleData>(
    query,
    (path: string) => request(path, scheduleDataSchema),
  );

  return { entries: data?.entries, isLoading, isError: error, retry: mutate };
}
