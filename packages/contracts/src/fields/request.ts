import { z } from "zod";

import {
  statusUpdateSchema,
  type StatusUpdate,
} from "@repo/contracts/shared/status";

const fieldNameSchema = z.string().trim().min(1, "Nama wajib diisi.");

export const createFieldTypeSchema = z.object({
  name: fieldNameSchema,
});

export const updateFieldTypeSchema = createFieldTypeSchema;

export const createFieldUnitSchema = z.object({
  name: fieldNameSchema,
  fieldTypeId: z.string().min(1, "Tipe lapangan wajib dipilih."),
});

export const updateFieldUnitSchema = createFieldUnitSchema;

export const fieldStatusUpdateSchema = statusUpdateSchema;

export type CreateFieldTypeInput = z.infer<typeof createFieldTypeSchema>;
export type UpdateFieldTypeInput = z.infer<typeof updateFieldTypeSchema>;
export type CreateFieldUnitInput = z.infer<typeof createFieldUnitSchema>;
export type UpdateFieldUnitInput = z.infer<typeof updateFieldUnitSchema>;
export type FieldStatusUpdate = StatusUpdate;
