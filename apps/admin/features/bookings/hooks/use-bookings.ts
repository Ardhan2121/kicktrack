"use client";

import useSWR from "swr";

import { bookingsSchema } from "@repo/contracts/bookings";
import type { Booking } from "@repo/contracts/bookings";

import { request } from "@/lib/api/client";

export function useBookings(fallbackData?: Booking[]) {
  const { data, error, isLoading, mutate } = useSWR<Booking[]>(
    "/bookings",
    (path) => request(path, bookingsSchema),
    { fallbackData },
  );

  return { bookings: data, isLoading, isError: error, mutate };
}
