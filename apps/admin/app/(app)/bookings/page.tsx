import { BookingsPage } from "@/features/bookings/components/bookings-page";
import { getBookings } from "@/features/bookings/data/bookings";

export default function BookingsRoute() {
  return <BookingsPage bookings={getBookings()} />;
}
