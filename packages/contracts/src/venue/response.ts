import { z } from "zod";

import { weekdaySchema } from "@repo/contracts/shared/weekday";
import { timeWithMessageSchema } from "@repo/contracts/shared/time";
import { timezoneSchema } from "@repo/contracts/shared/timezone";

export const venueOperatingHourSchema = z
  .object({
    day: weekdaySchema,
    isOpen: z.boolean(),
    openTime: timeWithMessageSchema,
    closeTime: timeWithMessageSchema,
  })
  .refine((value) => !value.isOpen || value.closeTime > value.openTime, {
    message: "Jam tutup harus setelah jam buka.",
    path: ["closeTime"],
  });

export const venueSettingsSchema = z.object({
  operatingHours: z
    .array(venueOperatingHourSchema)
    .length(7)
    .refine(
      (value) => {
        const days = value.map((hour) => hour.day);
        return (
          new Set(days).size === 7 &&
          days.every((day) => day >= 1 && day <= 7)
        );
      },
      { message: "Hari 1-7 wajib lengkap dan unik." },
    ),
  timezone: timezoneSchema,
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

export type VenueOperatingHour = z.infer<typeof venueOperatingHourSchema>;
export type VenueSettings = z.infer<typeof venueSettingsSchema>;
