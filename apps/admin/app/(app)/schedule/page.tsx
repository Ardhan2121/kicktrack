import type { FieldsData } from "@repo/contracts/fields";
import type { VenueSettings } from "@repo/contracts/venue";
import { SchedulePage } from "@/features/schedule/components/schedule-page";
import { requestServer } from "@/lib/api/server";

export default async function ScheduleRoute() {
  const [initialFields, venueSettings] = await Promise.all([
    requestServer<FieldsData>("/fields"),
    requestServer<VenueSettings>("/venue-settings"),
  ]);

  return (
    <SchedulePage
      initialFields={initialFields}
      venueSettings={venueSettings}
    />
  );
}
