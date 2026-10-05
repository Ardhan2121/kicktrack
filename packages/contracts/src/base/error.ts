import { z } from "zod";

export const errorDetailSchema = z.object({
  field: z.string().min(1),
  message: z.string().min(1),
});

export const errorSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  details: z.array(errorDetailSchema).optional(),
});

export type ErrorDetail = z.infer<typeof errorDetailSchema>;
export type ErrorContract = z.infer<typeof errorSchema>;
