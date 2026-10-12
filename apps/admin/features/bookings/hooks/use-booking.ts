"use client";

import useSWR from "swr";

import type { Booking } from "@repo/contracts/bookings";

import { request } from "@/lib/api/client";

export function useBooking(id: string, fallbackData?: Booking) {
  const { data, error, isLoading, mutate } = useSWR<Booking>(
    `/bookings/${id}`,
    (path) => request<Booking>(path),
    { fallbackData },
  );

  return { booking: data, isLoading, isError: error, mutate };
}
