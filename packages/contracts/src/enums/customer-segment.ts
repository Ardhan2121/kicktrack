import { z } from "zod";

export const customerSegmentSchema = z.enum([
  "new",
  "active",
  "loyal",
  "passive",
]);

export type CustomerSegment = z.infer<typeof customerSegmentSchema>;
