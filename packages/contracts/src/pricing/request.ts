import { z } from "zod";

import {
  statusUpdateSchema,
  type StatusUpdate,
} from "@repo/contracts/shared/status";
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

export const createPricingRuleSchema = z
  .object({
    fieldTypeId: z.string().min(1, "Tipe lapangan wajib dipilih."),
    days: z.array(weekdaySchema).min(1, "Pilih minimal satu hari."),
    startTime: onTheHourTimeSchema,
    endTime: onTheHourTimeSchema,
    pricePerSession: pricePerSessionSchema,
  })
  .refine((value) => value.endTime > value.startTime, {
    message: "Jam selesai harus setelah jam mulai.",
    path: ["endTime"],
  });

export const updatePricingRuleSchema = createPricingRuleSchema;

export const pricingStatusUpdateSchema = statusUpdateSchema;

export type CreatePricingRuleInput = z.infer<typeof createPricingRuleSchema>;
export type PricingRuleFormValues = z.input<typeof createPricingRuleSchema>;
export type UpdatePricingRuleInput = z.infer<typeof updatePricingRuleSchema>;
export type PricingStatusUpdate = StatusUpdate;
