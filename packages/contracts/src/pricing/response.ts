import { z } from "zod";

import { errorSchema } from "@repo/contracts/base/error";
import { weekdaySchema } from "@repo/contracts/shared/weekday";
import { onTheHourTimeSchema } from "@repo/contracts/shared/time";

export const pricingSlotSchema = z.object({
  id: z.string().min(1),
  fieldTypeId: z.string().min(1),
  day: weekdaySchema,
  startTime: onTheHourTimeSchema,
  pricePerSession: z.number().int().positive(),
});

export const pricingDataSchema = z.object({
  slots: z.array(pricingSlotSchema),
});

export type PricingSlot = z.infer<typeof pricingSlotSchema>;
export type PricingData = z.infer<typeof pricingDataSchema>;

export const pricingErrorCodeSchema = z.enum([
  "PRICING_SLOTS_INVALID",
  "FIELD_TYPE_NOT_FOUND",
]);

export const pricingErrorSchema = errorSchema.extend({
  code: pricingErrorCodeSchema,
});

export type PricingErrorCode = z.infer<typeof pricingErrorCodeSchema>;
export type PricingError = z.infer<typeof pricingErrorSchema>;
