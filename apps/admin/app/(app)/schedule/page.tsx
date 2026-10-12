import type { FieldsData } from "@repo/contracts/fields";
import type { VenueSettings } from "@repo/contracts/venue";
import { getFields } from "@/features/fields/data/fields";
import { SchedulePage } from "@/features/schedule/components/schedule-page";
import { getVenueSettings } from "@/features/venue/data/venue";
import { requestServer } from "@/lib/api/server";

export default async function ScheduleRoute() {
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
    <SchedulePage
      initialFields={initialFields}
      venueSettings={venueSettings}
    />
  );
}
