"use client";

import useSWR from "swr";

import type { PricingData } from "@repo/contracts/pricing";

import { request } from "@/lib/api/client";

export function usePricing(fallbackData?: PricingData) {
  const { data, error, isLoading, mutate } = useSWR<PricingData>(
    "/pricing-rules",
    (path) => request<PricingData>(path),
    { fallbackData },
  );

  return { pricing: data, isLoading, isError: error, mutate };
}
