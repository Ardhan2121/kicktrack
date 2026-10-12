import { z } from "zod";

import { errorSchema } from "@repo/contracts/base/error";

export const fieldTypeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  isActive: z.boolean(),
});

export const fieldUnitSchema = z.object({
  id: z.string().min(1),
  fieldTypeId: z.string().min(1),
  name: z.string().min(1),
  isActive: z.boolean(),
});

export const fieldsDataSchema = z.object({
  types: z.array(fieldTypeSchema),
  units: z.array(fieldUnitSchema),
});

export type FieldType = z.infer<typeof fieldTypeSchema>;
export type FieldUnit = z.infer<typeof fieldUnitSchema>;
export type FieldsData = z.infer<typeof fieldsDataSchema>;

export const fieldErrorCodeSchema = z.enum([
  "FIELD_TYPE_NOT_FOUND",
  "FIELD_TYPE_HAS_ACTIVE_UNITS",
  "FIELD_UNIT_NOT_FOUND",
]);

export const fieldErrorSchema = errorSchema.extend({
  code: fieldErrorCodeSchema,
});

export type FieldErrorCode = z.infer<typeof fieldErrorCodeSchema>;
export type FieldError = z.infer<typeof fieldErrorSchema>;
