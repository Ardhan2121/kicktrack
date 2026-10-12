"use client";

import useSWR from "swr";

import type { Customer } from "@repo/contracts/customers";

import { request } from "@/lib/api/client";

export function useCustomers(fallbackData?: Customer[]) {
  const { data, error, isLoading, mutate } = useSWR<Customer[]>(
    "/customers",
    (path) => request<Customer[]>(path),
    { fallbackData },
  );

  return { customers: data, isLoading, isError: error, mutate };
}
