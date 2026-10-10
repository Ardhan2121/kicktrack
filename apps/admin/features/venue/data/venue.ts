import { venueSettingsSchema, type VenueSettings } from "@repo/contracts/venue";

const venueSettings = venueSettingsSchema.parse({
  operatingHours: [
    { day: 1, isOpen: true, openTime: "08:00", closeTime: "23:00" },
    { day: 2, isOpen: true, openTime: "08:00", closeTime: "23:00" },
    { day: 3, isOpen: true, openTime: "08:00", closeTime: "23:00" },
    { day: 4, isOpen: true, openTime: "08:00", closeTime: "23:00" },
    { day: 5, isOpen: true, openTime: "13:00", closeTime: "23:00" },
    { day: 6, isOpen: true, openTime: "08:00", closeTime: "23:00" },
    { day: 7, isOpen: false, openTime: "08:00", closeTime: "23:00" },
  ],
  minDownPaymentPercent: 50,
  timezone: "Asia/Jakarta",
});

export function getVenueSettings(): VenueSettings {
  return {
    ...venueSettings,
    operatingHours: venueSettings.operatingHours.map((hour) => ({ ...hour })),
  };
}
