import { z } from "zod";

export const customerSegmentSchema = z.enum([
  "new",
  "active",
  "loyal",
  "passive",
]);

export type CustomerSegment = z.infer<typeof customerSegmentSchema>;

export interface SegmentInput {
  /** Jumlah booking Completed sepanjang masa. */
  completedCount: number;
  /** Jumlah booking Completed dalam 30 hari terakhir. */
  recentCompletedCount: number;
  /** Waktu pendaftaran pelanggan. */
  registeredAt: Date;
}

/**
 * Klasifikasi segmen pelanggan (BR-CRM-002), dievaluasi berurutan:
 * Pasif → Loyal → Aktif → Baru. Jendela 30 hari pakai UTC.
 */
export function classifyCustomerSegment(
  input: SegmentInput,
  now: Date = new Date(),
): CustomerSegment {
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  const registeredMoreThan30Days =
    now.getTime() - input.registeredAt.getTime() > thirtyDaysMs;
  if (input.recentCompletedCount === 0 && registeredMoreThan30Days) {
    return "passive";
  }
  if (input.completedCount >= 5 && input.recentCompletedCount >= 1) {
    return "loyal";
  }
  if (input.completedCount >= 2 && input.recentCompletedCount >= 1) {
    return "active";
  }
  return "new";
}
