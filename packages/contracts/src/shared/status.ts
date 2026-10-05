import { z } from "zod";

export const statusUpdateSchema = z.object({
  isActive: z.boolean(),
});

export type StatusUpdate = z.infer<typeof statusUpdateSchema>;
