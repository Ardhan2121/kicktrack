"use client";

import useSWR from "swr";
import {
  dashboardResponseSchema,
  type DashboardResponse,
} from "@repo/contracts/dashboard";

import { request } from "@/lib/api/client";

export function useDashboard(initialDashboard: DashboardResponse) {
  const { data, isValidating, mutate } = useSWR<DashboardResponse>(
    "/dashboard",
    (path) => request(path, dashboardResponseSchema),
    { fallbackData: initialDashboard, keepPreviousData: true },
  );

  return {
    dashboard: data ?? initialDashboard,
    isValidating,
    mutate,
  };
}
