"use client";

import useSWR from "swr";

import type { Booking } from "@repo/contracts/bookings";

import { request } from "@/lib/api/client";

export function useBookings(fallbackData?: Booking[]) {
  const { data, error, isLoading, mutate } = useSWR<Booking[]>(
    "/bookings",
    (path) => request<Booking[]>(path),
    { fallbackData },
  );

  return { bookings: data, isLoading, isError: error, mutate };
}
