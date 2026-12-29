import { z } from "zod";

import { customerSegmentSchema } from "@repo/contracts/enums/customer-segment";

export const reportSummarySchema = z.object({
  /** Total harga booking yang bermain dalam rentang (ikut tanggal bermain). */
  bookingValue: z.number().int().min(0),
  bookingCount: z.number().int().min(0),
  /** Payment non-void yang tercatat dalam rentang (ikut tanggal transaksi). */
  netPayments: z.number().int().min(0),
  paymentCount: z.number().int().min(0),
  outstanding: z.number().int().min(0),
  outstandingCount: z.number().int().min(0),
  avgOccupancy: z.number().min(0).max(100),
});

export const reportTrendPointSchema = z.object({
  date: z.iso.date(),
  bookingValue: z.number().int().min(0),
  netPayment: z.number().int().min(0),
});

export const reportFieldRowSchema = z.object({
  unitId: z.string().min(1),
  unitName: z.string().min(1),
  typeName: z.string().min(1),
  bookings: z.number().int().min(0),
  sessions: z.number().int().min(0),
  occupancy: z.number().min(0).max(100),
  revenue: z.number().int().min(0),
});

export const reportSegmentEntrySchema = z.object({
  segment: customerSegmentSchema,
  count: z.number().int().min(0),
});

export const reportTopCustomerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  teamName: z.string(),
  completedCount: z.number().int().min(0),
  favoriteUnit: z.union([z.string().min(1), z.null()]),
  segment: customerSegmentSchema,
});

export const reportOutstandingRowSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  customerName: z.string().min(1),
  date: z.iso.date(),
  time: z.string().min(1),
  outstanding: z.number().int().min(0),
});

export const reportResponseSchema = z.object({
  range: z.object({
    start: z.iso.date(),
    end: z.iso.date(),
  }),
  summary: reportSummarySchema,
  trend: z.array(reportTrendPointSchema),
  fieldRows: z.array(reportFieldRowSchema),
  segments: z.array(reportSegmentEntrySchema),
  customerTotal: z.number().int().min(0),
  repeatCustomers: z.number().int().min(0),
  topCustomers: z.array(reportTopCustomerSchema),
  outstandingRows: z.array(reportOutstandingRowSchema),
});

export type ReportSummary = z.infer<typeof reportSummarySchema>;
export type ReportTrendPoint = z.infer<typeof reportTrendPointSchema>;
export type ReportFieldRow = z.infer<typeof reportFieldRowSchema>;
export type ReportSegmentEntry = z.infer<typeof reportSegmentEntrySchema>;
export type ReportTopCustomer = z.infer<typeof reportTopCustomerSchema>;
export type ReportOutstandingRow = z.infer<typeof reportOutstandingRowSchema>;
export type ReportResponse = z.infer<typeof reportResponseSchema>;
