import type { VenueSettings } from "@repo/contracts/venue";

import { requestServer } from "@/lib/api/server";
import { VenueSettingsPage } from "@/features/venue/components/venue-settings-page";
import { getVenueSettings } from "@/features/venue/data/venue";

export default async function VenueRoute() {
  let initialSettings = getVenueSettings();
  try {
    initialSettings = await requestServer<VenueSettings>("/venue-settings");
  } catch {
    // Fallback mock saat API mati; dibersihkan di Fase 6.
  }
  return <VenueSettingsPage initialSettings={initialSettings} />;
}
