"use client";

import { useState } from "react";
import { mutate as mutateCache } from "swr";

import { bookingSchema } from "@repo/contracts/bookings";
import type { Booking, CreateBookingRequest } from "@repo/contracts/bookings";

import { request } from "@/lib/api/client";

export function useCreateBooking() {
  const [isMutating, setIsMutating] = useState(false);

  async function createBooking(input: CreateBookingRequest): Promise<Booking> {
    setIsMutating(true);
    try {
      const result = await request("/bookings", bookingSchema, {
        method: "POST",
        body: JSON.stringify(input),
      });
      await mutateCache(
        (key) => typeof key === "string" && key.startsWith("/schedule"),
      );
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  return { createBooking, isMutating };
}
