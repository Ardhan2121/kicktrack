"use client";

import useSWR from "swr";

import { pricingDataSchema } from "@repo/contracts/pricing";
import type { PricingData } from "@repo/contracts/pricing";

import { request } from "@/lib/api/client";

export function usePricing(fallbackData?: PricingData) {
  const { data, error, isLoading, mutate } = useSWR<PricingData>(
    "/pricing-rules",
    (path) => request(path, pricingDataSchema),
    { fallbackData },
  );

  return { pricing: data, isLoading, isError: error, mutate };
}
