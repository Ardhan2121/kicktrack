import { z } from "zod";

import { weekdaySchema } from "@repo/contracts/weekdays";

const venueTimeSchema = z.iso.time({
  precision: -1,
  message: "Format jam tidak valid, gunakan HH:MM.",
});

export const venueOperatingHourSchema = z
  .object({
    day: weekdaySchema,
    isOpen: z.boolean(),
    openTime: venueTimeSchema,
    closeTime: venueTimeSchema,
  })
  .refine((value) => !value.isOpen || value.closeTime > value.openTime, {
    message: "Jam tutup harus setelah jam buka.",
    path: ["closeTime"],
  });

export const venueSettingsSchema = z.object({
  operatingHours: z.array(venueOperatingHourSchema).length(7),
  minDownPaymentPercent: z
    .union([z.nan(), z.coerce.number()])
    .transform((value) => (Number.isNaN(value) ? 0 : value))
    .pipe(
      z
        .number()
        .min(0, "Minimal DP minimal 0%.")
        .max(100, "Minimal DP maksimal 100%."),
    ),
});

export const updateVenueSettingsSchema = venueSettingsSchema;

export type VenueOperatingHour = z.infer<typeof venueOperatingHourSchema>;
export type VenueSettings = z.infer<typeof venueSettingsSchema>;
export type UpdateVenueSettingsInput = z.infer<
  typeof updateVenueSettingsSchema
>;

// Form-facing values (schema input before the NaN-to-0 transform). Use this
// as the react-hook-form generic so it matches zodResolver's expected input.
export type UpdateVenueSettingsFormValues = z.input<
  typeof updateVenueSettingsSchema
>;
