import { VenueSettingsPage } from "@/features/venue/components/venue-settings-page";
import { getVenueSettings } from "@/features/venue/data/venue";

export default function VenueRoute() {
  return <VenueSettingsPage initialSettings={getVenueSettings()} />;
}
