import type { Booking } from "@repo/contracts/bookings";

import { requestServer } from "@/lib/api/server";
import { BookingsPage } from "@/features/bookings/components/bookings-page";

export default async function BookingsRoute() {
  const initialBookings = await requestServer<Booking[]>("/bookings");

  return <BookingsPage initialBookings={initialBookings} />;
}
