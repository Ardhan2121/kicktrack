"use client";

import { useState } from "react";
import { mutate as mutateCache } from "swr";

import { pricingRuleSchema } from "@repo/contracts/pricing";
import type {
  CreatePricingRuleInput,
  UpdatePricingRuleInput,
} from "@repo/contracts/pricing";

import { request } from "@/lib/api/client";

const PRICING_KEY = "/pricing-rules";

export function usePricingMutations() {
  const [isMutating, setIsMutating] = useState(false);

  async function saveRule(
    id: string | undefined,
    input: CreatePricingRuleInput | UpdatePricingRuleInput,
  ) {
    setIsMutating(true);
    try {
      const result =
        id === undefined
          ? await request(PRICING_KEY, pricingRuleSchema, {
              method: "POST",
              body: JSON.stringify(input),
            })
          : await request(`${PRICING_KEY}/${id}`, pricingRuleSchema, {
              method: "PATCH",
              body: JSON.stringify(input),
            });
      await mutateCache(PRICING_KEY);
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  async function changeStatus(id: string, isActive: boolean) {
    setIsMutating(true);
    try {
      const result = await request(
        `${PRICING_KEY}/${id}/status`,
        pricingRuleSchema,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive }),
        },
      );
      await mutateCache(PRICING_KEY);
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  return { saveRule, changeStatus, isMutating };
}
