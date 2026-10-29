import { venueSettingsSchema } from "@repo/contracts/venue";

import { requestServer } from "@/lib/api/server";
import { requirePagePermission } from "@/lib/auth/page-guard";
import { VenueSettingsPage } from "@/features/venue/components/venue-settings-page";

export default async function VenueRoute() {
  await requirePagePermission("venue-settings.manage");
  const initialSettings = await requestServer(
    "/venue-settings",
    venueSettingsSchema,
  );

  return <VenueSettingsPage initialSettings={initialSettings} />;
}
