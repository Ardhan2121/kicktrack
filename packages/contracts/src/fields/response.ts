import { z } from "zod";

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
