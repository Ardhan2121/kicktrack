"use client";

import useSWR from "swr";

import type { Employee } from "@repo/contracts/employees";

import { request } from "@/lib/api/client";

export function useEmployees(fallbackData?: Employee[]) {
  const { data, error, isLoading, mutate } = useSWR<Employee[]>(
    "/employees",
    (path) => request<Employee[]>(path),
    { fallbackData },
  );

  return { employees: data, isLoading, isError: error, mutate };
}
