import { z } from "zod";

import { bookingStatusSchema } from "@repo/contracts/enums/booking-status";
import { timeSchema } from "@repo/contracts/shared/time";

export const dashboardTimelineUnitSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  typeName: z.string().min(1),
});

export const dashboardTimelineEntrySchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  unitId: z.string().min(1),
  /** Sesi berurut dalam satu booking digabung jadi satu rentang. */
  start: timeSchema,
  end: timeSchema,
  customer: z.string().min(1),
  status: bookingStatusSchema,
});

export const dashboardTimelineSchema = z.object({
  openTime: timeSchema.nullable(),
  closeTime: timeSchema.nullable(),
  units: z.array(dashboardTimelineUnitSchema),
  entries: z.array(dashboardTimelineEntrySchema),
});

export const dashboardSummarySchema = z.object({
  bookingCount: z.number().int().min(0),
  /** Booking "booked" yang jam mulainya belum terlewat di jam venue. */
  upcomingCount: z.number().int().min(0),
  /** Payment tidak-void yang transaksinya tercatat hari ini (tz venue). */
  netPayments: z.number().int().min(0),
  occupancy: z.number().min(0).max(100),
  /** Sisa tagihan booking aktif; no-show & cancelled dihapus (DP hangus). */
  outstanding: z.number().int().min(0),
  outstandingCount: z.number().int().min(0),
});

export const dashboardPendingRowSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  customer: z.string().min(1),
  start: timeSchema,
  unitName: z.string().min(1),
  /** Sisa tagihan booking "booked"/"checked-in"; DP hangus setelah batal/absen. */
  outstanding: z.number().int().min(0),
});

export const dashboardNextUpSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  customer: z.string().min(1),
  start: timeSchema,
  end: timeSchema,
  unitName: z.string().min(1),
  outstanding: z.number().int().min(0),
});

export const dashboardResponseSchema = z.object({
  date: z.iso.date(),
  summary: dashboardSummarySchema,
  timeline: dashboardTimelineSchema,
  pendingPayments: z.array(dashboardPendingRowSchema),
  nextUp: dashboardNextUpSchema.nullable(),
});

export type DashboardTimelineUnit = z.infer<
  typeof dashboardTimelineUnitSchema
>;
export type DashboardTimelineEntry = z.infer<
  typeof dashboardTimelineEntrySchema
>;
export type DashboardTimeline = z.infer<typeof dashboardTimelineSchema>;
export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;
export type DashboardPendingRow = z.infer<typeof dashboardPendingRowSchema>;
export type DashboardNextUp = z.infer<typeof dashboardNextUpSchema>;
export type DashboardResponse = z.infer<typeof dashboardResponseSchema>;
