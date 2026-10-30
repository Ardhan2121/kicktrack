"use client";

import { DatePicker } from "@repo/ui/components/date-picker";
import { Label } from "@repo/ui/components/label";

import { useVenueToday } from "@/features/venue/hooks/use-venue-datetime";

import type { ReportRange } from "../hooks/use-reports";

interface ReportDateRangeProps {
  range: ReportRange;
  onChange: (range: ReportRange) => void;
}

export function ReportDateRange({ range, onChange }: ReportDateRangeProps) {
  const today = useVenueToday();

  function handleStart(value: string | undefined) {
    if (!value) return;
    onChange({
      start: value,
      end: range.end < value ? value : range.end,
    });
  }

  function handleEnd(value: string | undefined) {
    if (!value) return;
    onChange({
      start: range.start > value ? value : range.start,
      end: value,
    });
  }

  return (
    <div className="flex items-end gap-2">
      <div className="flex flex-col gap-1.5">
        <Label
          className="text-muted-foreground text-xs"
          htmlFor="report-range-start"
        >
          Dari
        </Label>
        <DatePicker
          id="report-range-start"
          ariaLabel="Tanggal mulai rentang laporan"
          max={today}
          value={range.start}
          onChange={handleStart}
          className="w-40"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label
          className="text-muted-foreground text-xs"
          htmlFor="report-range-end"
        >
          Sampai
        </Label>
        <DatePicker
          id="report-range-end"
          ariaLabel="Tanggal akhir rentang laporan"
          min={range.start}
          max={today}
          value={range.end}
          onChange={handleEnd}
          className="w-40"
        />
      </div>
    </div>
  );
}
