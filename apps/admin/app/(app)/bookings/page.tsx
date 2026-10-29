import { bookingsSchema } from "@repo/contracts/bookings";

import { BookingsPage } from "@/features/bookings/components/bookings-page";
import { requestServer } from "@/lib/api/server";
import { requirePagePermission } from "@/lib/auth/page-guard";

export default async function BookingsRoute() {
  await requirePagePermission("bookings.manage");
  const initialBookings = await requestServer("/bookings", bookingsSchema);

  return <BookingsPage initialBookings={initialBookings} />;
}
