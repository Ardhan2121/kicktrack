import { z } from "zod";

import { errorSchema } from "@repo/contracts/base/error";
import { weekdaySchema } from "@repo/contracts/shared/weekday";
import { onTheHourTimeSchema } from "@repo/contracts/shared/time";

export const pricingRuleSchema = z
  .object({
    id: z.string().min(1),
    fieldTypeId: z.string().min(1),
    days: z.array(weekdaySchema).min(1),
    startTime: onTheHourTimeSchema,
    endTime: onTheHourTimeSchema,
    pricePerSession: z.number().int().positive(),
    isActive: z.boolean(),
  })
  .refine((value) => value.endTime > value.startTime, {
    message: "Jam selesai harus setelah jam mulai.",
    path: ["endTime"],
  });

export const pricingDataSchema = z.object({
  rules: z.array(pricingRuleSchema),
});

export type PricingRule = z.infer<typeof pricingRuleSchema>;
export type PricingData = z.infer<typeof pricingDataSchema>;

export const pricingErrorCodeSchema = z.enum([
  "PRICING_RULE_OVERLAP",
  "PRICING_RULE_NOT_FOUND",
  "FIELD_TYPE_NOT_FOUND",
]);

export const pricingErrorSchema = errorSchema.extend({
  code: pricingErrorCodeSchema,
});

export type PricingErrorCode = z.infer<typeof pricingErrorCodeSchema>;
export type PricingError = z.infer<typeof pricingErrorSchema>;
