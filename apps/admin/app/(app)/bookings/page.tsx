import type { Booking } from "@repo/contracts/bookings";

import { requestServer } from "@/lib/api/server";
import { BookingsPage } from "@/features/bookings/components/bookings-page";
import { getBookings } from "@/features/bookings/data/bookings";

export default async function BookingsRoute() {
  let initialBookings: Booking[];
  try {
    initialBookings = await requestServer<Booking[]>("/bookings");
  } catch {
    // Fallback mock saat API mati; dibersihkan di Fase 6.
    initialBookings = getBookings();
  }

  return <BookingsPage initialBookings={initialBookings} />;
}
