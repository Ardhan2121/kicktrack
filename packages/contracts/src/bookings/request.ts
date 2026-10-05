import { z } from "zod";

import { timeSchema } from "@repo/contracts/shared/time";

export const bookingPrefillSchema = z.object({
  fieldTypeId: z.string().optional(),
  fieldUnitId: z.string().optional(),
  date: z.iso.date().optional(),
  startTime: timeSchema.optional(),
  sessionCount: z.coerce.number().int().min(1).max(12).optional(),
});

export type BookingPrefill = z.infer<typeof bookingPrefillSchema>;
