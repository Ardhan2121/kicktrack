"use client";

import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";

import { useVenueToday } from "@/features/venue/hooks/use-venue-datetime";

import type { ReportRange } from "../hooks/use-reports";

interface ReportDateRangeProps {
  range: ReportRange;
  onChange: (range: ReportRange) => void;
}

export function ReportDateRange({ range, onChange }: ReportDateRangeProps) {
  const today = useVenueToday();

  function handleStart(value: string) {
    if (!value) return;
    onChange({
      start: value,
      end: range.end < value ? value : range.end,
    });
  }

  function handleEnd(value: string) {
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
        <Input
          id="report-range-start"
          type="date"
          value={range.start}
          min={undefined}
          max={today}
          onChange={(event) => handleStart(event.target.value)}
          className="w-36"
          aria-label="Tanggal mulai rentang laporan"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label
          className="text-muted-foreground text-xs"
          htmlFor="report-range-end"
        >
          Sampai
        </Label>
        <Input
          id="report-range-end"
          type="date"
          value={range.end}
          min={range.start}
          max={today}
          onChange={(event) => handleEnd(event.target.value)}
          className="w-36"
          aria-label="Tanggal akhir rentang laporan"
        />
      </div>
    </div>
  );
}
