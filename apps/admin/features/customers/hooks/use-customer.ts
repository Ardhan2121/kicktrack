"use client";

import useSWR from "swr";

import type { Customer } from "@repo/contracts/customers";

import { request } from "@/lib/api/client";

export function useCustomer(id: string, fallbackData?: Customer) {
  const { data, error, isLoading, mutate } = useSWR<Customer>(
    `/customers/${id}`,
    (path) => request<Customer>(path),
    { fallbackData },
  );

  return { customer: data, isLoading, isError: error, mutate };
}
