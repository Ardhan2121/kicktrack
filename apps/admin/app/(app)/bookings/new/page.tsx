import { bookingPrefillSchema } from "@repo/contracts/bookings";
import { CreateBookingPage } from "@/features/bookings/components/create-booking-page";
import { getCustomers } from "@/features/customers/data/customers";
import { getFields } from "@/features/fields/data/fields";
import { getPricing } from "@/features/pricing/data/pricing";
import { getVenueSettings } from "@/features/venue/data/venue";

interface CreateBookingRouteProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CreateBookingRoute({
  searchParams,
}: CreateBookingRouteProps) {
  const result = bookingPrefillSchema.safeParse(await searchParams);

  return (
    <CreateBookingPage
      initialCustomers={getCustomers()}
      fields={getFields()}
      pricing={getPricing()}
      venue={getVenueSettings()}
      prefill={result.success ? result.data : {}}
    />
  );
}
