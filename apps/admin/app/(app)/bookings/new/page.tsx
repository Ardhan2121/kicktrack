import { bookingPrefillSchema } from "@repo/contracts/bookings";
import type { Customer } from "@repo/contracts/customers";
import type { FieldsData } from "@repo/contracts/fields";
import type { VenueSettings } from "@repo/contracts/venue";
import { CreateBookingPage } from "@/features/bookings/components/create-booking-page";
import { requestServer } from "@/lib/api/server";

interface CreateBookingRouteProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CreateBookingRoute({
  searchParams,
}: CreateBookingRouteProps) {
  const result = bookingPrefillSchema.safeParse(await searchParams);

  const [initialCustomers, fields, venueSettings] = await Promise.all([
    requestServer<Customer[]>("/customers"),
    requestServer<FieldsData>("/fields"),
    requestServer<VenueSettings>("/venue-settings"),
  ]);

  return (
    <CreateBookingPage
      initialCustomers={initialCustomers}
      fields={initialFields}
      venue={venueSettings}
      prefill={result.success ? result.data : {}}
    />
  );
}
