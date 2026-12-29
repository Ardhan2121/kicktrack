"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  reportResponseSchema,
  type ReportResponse,
} from "@repo/contracts/reports";

import { request } from "@/lib/api/client";

export interface ReportRange {
  start: string;
  end: string;
}

export function useReports(initialReport: ReportResponse) {
  const [range, setRange] = useState<ReportRange>(initialReport.range);
  const key = `/reports?start=${range.start}&end=${range.end}`;

  const { data, isValidating, mutate } = useSWR<ReportResponse>(
    key,
    (path) => request(path, reportResponseSchema),
    { fallbackData: initialReport, keepPreviousData: true },
  );

  return {
    report: data ?? initialReport,
    range,
    setRange,
    isValidating,
    mutate,
  };
}
