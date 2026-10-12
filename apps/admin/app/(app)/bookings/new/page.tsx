import { bookingPrefillSchema } from "@repo/contracts/bookings";
import type { Customer } from "@repo/contracts/customers";
import type { FieldsData } from "@repo/contracts/fields";
import type { VenueSettings } from "@repo/contracts/venue";
import { CreateBookingPage } from "@/features/bookings/components/create-booking-page";
import { getCustomers } from "@/features/customers/data/customers";
import { getFields } from "@/features/fields/data/fields";
import { getVenueSettings } from "@/features/venue/data/venue";
import { requestServer } from "@/lib/api/server";

interface CreateBookingRouteProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CreateBookingRoute({
  searchParams,
}: CreateBookingRouteProps) {
  const result = bookingPrefillSchema.safeParse(await searchParams);

  let initialCustomers: Customer[];
  try {
    initialCustomers = await requestServer<Customer[]>("/customers");
  } catch {
    initialCustomers = getCustomers();
  }

  let initialFields: FieldsData;
  try {
    initialFields = await requestServer<FieldsData>("/fields");
  } catch {
    initialFields = getFields();
  }

  let venueSettings: VenueSettings;
  try {
    venueSettings = await requestServer<VenueSettings>("/venue-settings");
  } catch {
    venueSettings = getVenueSettings();
  }

  return (
    <CreateBookingPage
      initialCustomers={initialCustomers}
      fields={initialFields}
      venue={venueSettings}
      prefill={result.success ? result.data : {}}
    />
  );
}
