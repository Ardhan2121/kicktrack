import { bookingPrefillSchema } from "@repo/contracts/bookings";
import type { Customer } from "@repo/contracts/customers";
import type { FieldsData } from "@repo/contracts/fields";
import { CreateBookingPage } from "@/features/bookings/components/create-booking-page";
import { requestServer } from "@/lib/api/server";

interface CreateBookingRouteProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CreateBookingRoute({
  searchParams,
}: CreateBookingRouteProps) {
  const result = bookingPrefillSchema.safeParse(await searchParams);

  const [initialCustomers, initialFields] = await Promise.all([
    requestServer<Customer[]>("/customers"),
    requestServer<FieldsData>("/fields"),
  ]);

  return (
    <CreateBookingPage
      initialCustomers={initialCustomers}
      fields={initialFields}
      prefill={result.success ? result.data : {}}
    />
  );
}
