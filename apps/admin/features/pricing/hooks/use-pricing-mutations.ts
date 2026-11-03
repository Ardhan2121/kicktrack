"use client";

import { useState } from "react";
import { mutate as mutateCache } from "swr";

import { pricingDataSchema } from "@repo/contracts/pricing";
import type { UpsertPricingSlotsInput } from "@repo/contracts/pricing";

import { request } from "@/lib/api/client";

import { PRICING_KEY } from "./use-pricing";

export function usePricingMutations() {
  const [isMutating, setIsMutating] = useState(false);

  async function saveSlots(
    fieldTypeId: string,
    input: UpsertPricingSlotsInput,
  ) {
    setIsMutating(true);
    try {
      const result = await request(
        `${PRICING_KEY}/${fieldTypeId}`,
        pricingDataSchema,
        {
          method: "PUT",
          body: JSON.stringify(input),
        },
      );
      await mutateCache(PRICING_KEY);
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  return { saveSlots, isMutating };
}
