import type { Booking } from "@repo/contracts/bookings";
import { notFound } from "next/navigation";

import { requestServer } from "@/lib/api/server";
import { BookingDetail } from "@/features/bookings/components/booking-detail";
import { getBookingById } from "@/features/bookings/data/bookings";

export default async function BookingDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let booking: Booking | undefined;
  try {
    booking = await requestServer<Booking>(`/bookings/${id}`);
  } catch {
    // Fallback mock saat API mati; dibersihkan di Fase 6.
    booking = getBookingById(id);
  }

  if (!booking) notFound();

  return <BookingDetail initialBooking={booking} />;
}
