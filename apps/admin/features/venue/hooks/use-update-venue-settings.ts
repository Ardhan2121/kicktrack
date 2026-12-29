"use client";

import { useState } from "react";
import { mutate as mutateCache } from "swr";
import { venueSettingsSchema } from "@repo/contracts/venue";
import type { UpdateVenueSettingsInput } from "@repo/contracts/venue";

import { request } from "@/lib/api/client";

export function useUpdateVenueSettings() {
  const [isMutating, setIsMutating] = useState(false);

  async function update(input: UpdateVenueSettingsInput) {
    setIsMutating(true);
    try {
      const result = await request("/venue-settings", venueSettingsSchema, {
        method: "PATCH",
        body: JSON.stringify(input),
      });
      await mutateCache("/venue-settings");
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  return { update, isMutating };
}
