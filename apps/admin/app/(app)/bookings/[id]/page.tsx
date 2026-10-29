import { bookingSchema } from "@repo/contracts/bookings";
import type { Booking } from "@repo/contracts/bookings";
import { notFound } from "next/navigation";

import { BookingDetail } from "@/features/bookings/components/booking-detail";
import { requestServer } from "@/lib/api/server";
import { requirePagePermission } from "@/lib/auth/page-guard";
import { ApiError } from "@/lib/api/shared";

export default async function BookingDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePagePermission("bookings.manage");
  const { id } = await params;

  let booking: Booking;
  try {
    booking = await requestServer(`/bookings/${id}`, bookingSchema);
  } catch (error) {
    if (error instanceof ApiError && error.code === "BOOKING_NOT_FOUND") {
      notFound();
    }
    throw error;
  }

  return <BookingDetail initialBooking={booking} />;
}
