import { z } from "zod";

const fieldNameSchema = z.string().trim().min(1, "Nama wajib diisi.");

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

export const createFieldTypeSchema = z.object({
  name: fieldNameSchema,
});

export const updateFieldTypeSchema = createFieldTypeSchema;

export const createFieldUnitSchema = z.object({
  name: fieldNameSchema,
  fieldTypeId: z.string().min(1, "Tipe lapangan wajib dipilih."),
});

export const updateFieldUnitSchema = createFieldUnitSchema;

export const fieldStatusUpdateSchema = z.object({
  isActive: z.boolean(),
});

export type FieldType = z.infer<typeof fieldTypeSchema>;
export type FieldUnit = z.infer<typeof fieldUnitSchema>;
export type FieldsData = z.infer<typeof fieldsDataSchema>;
export type CreateFieldTypeInput = z.infer<typeof createFieldTypeSchema>;
export type UpdateFieldTypeInput = z.infer<typeof updateFieldTypeSchema>;
export type CreateFieldUnitInput = z.infer<typeof createFieldUnitSchema>;
export type UpdateFieldUnitInput = z.infer<typeof updateFieldUnitSchema>;
export type FieldStatusUpdate = z.infer<typeof fieldStatusUpdateSchema>;
