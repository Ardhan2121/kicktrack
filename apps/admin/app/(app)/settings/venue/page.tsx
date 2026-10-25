import { venueSettingsSchema } from "@repo/contracts/venue";

import { requestServer } from "@/lib/api/server";
import { VenueSettingsPage } from "@/features/venue/components/venue-settings-page";

export default async function VenueRoute() {
  const initialSettings = await requestServer(
    "/venue-settings",
    venueSettingsSchema,
  );

  return <VenueSettingsPage initialSettings={initialSettings} />;
}
