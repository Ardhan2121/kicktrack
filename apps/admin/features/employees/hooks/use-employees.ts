"use client";

import useSWR from "swr";

import { employeesSchema } from "@repo/contracts/employees";
import type { Employee } from "@repo/contracts/employees";

import { request } from "@/lib/api/client";

export function useEmployees(fallbackData?: Employee[]) {
  const { data, error, isLoading, mutate } = useSWR<Employee[]>(
    "/employees",
    (path) => request(path, employeesSchema),
    { fallbackData },
  );

  return { employees: data, isLoading, isError: error, mutate };
}
