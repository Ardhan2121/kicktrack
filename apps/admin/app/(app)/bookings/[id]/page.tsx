import { BookingDetail } from "@/features/bookings/components/booking-detail";
import { getBookingById } from "@/features/bookings/data/bookings";
import { notFound } from "next/navigation";

export default async function BookingDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const booking = getBookingById(id);

  if (!booking) notFound();

  return <BookingDetail booking={booking} />;
}
