import { z } from "zod";

import { weekdaySchema } from "@repo/contracts/shared/weekday";
import { onTheHourTimeSchema } from "@repo/contracts/shared/time";

const pricePerSessionSchema = z
  .union([z.nan(), z.coerce.number()])
  .transform((value) => (Number.isNaN(value) ? 0 : value))
  .pipe(
    z
      .number()
      .int("Harga harus berupa angka bulat.")
      .positive("Harga harus lebih dari Rp0."),
  );

export const pricingSlotInputSchema = z.object({
  day: weekdaySchema,
  startTime: onTheHourTimeSchema,
  pricePerSession: pricePerSessionSchema,
});

export const upsertPricingSlotsSchema = z.object({
  slots: z.array(pricingSlotInputSchema).min(1, "Pilih minimal satu jam."),
});

export type PricingSlotInput = z.infer<typeof pricingSlotInputSchema>;
export type PricingSlotFormValues = z.input<typeof pricingSlotInputSchema>;
export type UpsertPricingSlotsInput = z.infer<typeof upsertPricingSlotsSchema>;
