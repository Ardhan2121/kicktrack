"use client";

import { useState } from "react";

import { bookingSchema } from "@repo/contracts/bookings";
import type { Booking } from "@repo/contracts/bookings";
import type { BookingStatusTransition } from "@repo/contracts/bookings/request";
import { transactionSchema } from "@repo/contracts/transactions";

import { request } from "@/lib/api/client";

export function useBookingActions() {
  const [isStatusMutating, setIsStatusMutating] = useState(false);
  const [isPaymentMutating, setIsPaymentMutating] = useState(false);

  async function changeStatus(
    id: string,
    status: BookingStatusTransition["status"],
  ): Promise<Booking> {
    setIsStatusMutating(true);
    try {
      return await request(`/bookings/${id}/status`, bookingSchema, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
    } finally {
      setIsStatusMutating(false);
    }
  }

  async function addPayment(bookingId: string, amount: number): Promise<void> {
    setIsPaymentMutating(true);
    try {
      await request("/transactions", transactionSchema, {
        method: "POST",
        body: JSON.stringify({ bookingId, amount }),
      });
    } finally {
      setIsPaymentMutating(false);
    }
  }

  return {
    changeStatus,
    addPayment,
    isStatusMutating,
    isPaymentMutating,
    isMutating: isStatusMutating || isPaymentMutating,
  };
}
