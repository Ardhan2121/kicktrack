import { z } from "zod";

export const reportQuerySchema = z
  .object({
    start: z.iso.date(),
    end: z.iso.date(),
  })
  .refine((query) => query.start <= query.end, {
    message: "Tanggal mulai harus sebelum atau sama dengan tanggal akhir.",
    path: ["start"],
  });

export type ReportQuery = z.infer<typeof reportQuerySchema>;
