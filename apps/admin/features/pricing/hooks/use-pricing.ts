"use client";

import useSWR from "swr";

import { pricingDataSchema } from "@repo/contracts/pricing";
import type { PricingData } from "@repo/contracts/pricing";

import { request } from "@/lib/api/client";

export const PRICING_KEY = "/pricing-slots";

export function usePricing(fallbackData?: PricingData) {
  const { data, error, isLoading, mutate } = useSWR<PricingData>(
    PRICING_KEY,
    (path) => request(path, pricingDataSchema),
    { fallbackData },
  );

  return { pricing: data, isLoading, isError: error, mutate };
}
