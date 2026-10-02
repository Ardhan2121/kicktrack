import { venueSettingsSchema, type VenueSettings } from "@repo/contracts/venue";

const venueSettings = venueSettingsSchema.parse({
  operatingHours: [
    { day: "senin", isOpen: true, openTime: "08:00", closeTime: "23:00" },
    { day: "selasa", isOpen: true, openTime: "08:00", closeTime: "23:00" },
    { day: "rabu", isOpen: true, openTime: "08:00", closeTime: "23:00" },
    { day: "kamis", isOpen: true, openTime: "08:00", closeTime: "23:00" },
    { day: "jumat", isOpen: true, openTime: "13:00", closeTime: "23:00" },
    { day: "sabtu", isOpen: true, openTime: "08:00", closeTime: "23:00" },
    { day: "minggu", isOpen: false, openTime: "08:00", closeTime: "23:00" },
  ],
  minDownPaymentPercent: 50,
});

export function getVenueSettings(): VenueSettings {
  return {
    ...venueSettings,
    operatingHours: venueSettings.operatingHours.map((hour) => ({ ...hour })),
  };
}
