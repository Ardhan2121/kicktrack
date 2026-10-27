import { z } from "zod";

export const dashboardQuerySchema = z.object({
  /** Default = hari ini di zona waktu venue (dicari di server). */
  date: z.iso.date().optional(),
});

export type DashboardQuery = z.infer<typeof dashboardQuerySchema>;
