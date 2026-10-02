import { z } from "zod";

import { weekdaySchema } from "@repo/contracts/weekdays";

const pricingTimeSchema = z.iso
  .time({
    precision: -1,
    message: "Format jam tidak valid, gunakan HH:MM.",
  })
  .refine((value) => value.endsWith(":00"), {
    message: "Jam harus menggunakan menit 00.",
  });

const pricePerSessionSchema = z
  .union([z.nan(), z.coerce.number()])
  .transform((value) => (Number.isNaN(value) ? 0 : value))
  .pipe(
    z
      .number()
      .int("Harga harus berupa angka bulat.")
      .positive("Harga harus lebih dari Rp0."),
  );

export const pricingRuleSchema = z
  .object({
    id: z.string().min(1),
    fieldTypeId: z.string().min(1),
    days: z.array(weekdaySchema).min(1),
    startTime: pricingTimeSchema,
    endTime: pricingTimeSchema,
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

export const createPricingRuleSchema = z
  .object({
    fieldTypeId: z.string().min(1, "Tipe lapangan wajib dipilih."),
    days: z.array(weekdaySchema).min(1, "Pilih minimal satu hari."),
    startTime: pricingTimeSchema,
    endTime: pricingTimeSchema,
    pricePerSession: pricePerSessionSchema,
  })
  .refine((value) => value.endTime > value.startTime, {
    message: "Jam selesai harus setelah jam mulai.",
    path: ["endTime"],
  });

export const updatePricingRuleSchema = createPricingRuleSchema;

export type PricingRule = z.infer<typeof pricingRuleSchema>;
export type PricingData = z.infer<typeof pricingDataSchema>;
export type CreatePricingRuleInput = z.infer<typeof createPricingRuleSchema>;
export type PricingRuleFormValues = z.input<typeof createPricingRuleSchema>;
export type UpdatePricingRuleInput = z.infer<typeof updatePricingRuleSchema>;
