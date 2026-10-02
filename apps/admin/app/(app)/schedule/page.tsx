import { getFields } from "@/features/fields/data/fields";
import { getPricing } from "@/features/pricing/data/pricing";
import { SchedulePage } from "@/features/schedule/components/schedule-page";
import { getVenueSettings } from "@/features/venue/data/venue";

export default function ScheduleRoute() {
  return (
    <SchedulePage
      initialFields={getFields()}
      initialPricing={getPricing()}
      venueSettings={getVenueSettings()}
    />
  );
}
