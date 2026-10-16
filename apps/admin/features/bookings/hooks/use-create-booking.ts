"use client";

import { useState } from "react";
import { mutate as mutateCache } from "swr";

import type {
  Booking,
  CreateBookingRequest,
} from "@repo/contracts/bookings";

import { request } from "@/lib/api/client";

export function useCreateBooking() {
  const [isMutating, setIsMutating] = useState(false);

  async function createBooking(input: CreateBookingRequest): Promise<Booking> {
    setIsMutating(true);
    try {
      const result = await request<Booking>("/bookings", {
        method: "POST",
        body: JSON.stringify(input),
      });
      await Promise.all([
        mutateCache("/bookings"),
        mutateCache("/transactions"),
        mutateCache(
          (key) => typeof key === "string" && key.startsWith("/schedule"),
        ),
      ]);
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  return { createBooking, isMutating };
}
