import type { Booking } from "@repo/contracts/bookings";

import { BookingsPage } from "@/features/bookings/components/bookings-page";
import { requestServer } from "@/lib/api/server";

export default async function BookingsRoute() {
  const initialBookings = await requestServer<Booking[]>("/bookings");

  return <BookingsPage initialBookings={initialBookings} />;
}
