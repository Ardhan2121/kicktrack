"use client";

import { DatePicker } from "@repo/ui/components/date-picker";

import { useVenueToday } from "@/features/venue/hooks/use-venue-datetime";

export type TransactionDateRange = [
  start: string | undefined,
  end: string | undefined,
];

interface TransactionDateRangeFilterProps {
  value: TransactionDateRange;
  onChange: (value: TransactionDateRange) => void;
}

export function TransactionDateRangeFilter({
  value,
  onChange,
}: TransactionDateRangeFilterProps) {
  const today = useVenueToday();
  const [start, end] = value;

  function handleStart(next: string | undefined) {
    if (!next) return;
    onChange([next, end && end < next ? next : end]);
  }

  function handleEnd(next: string | undefined) {
    if (!next) return;
    onChange([start && start > next ? next : start, next]);
  }

  return (
    <div className="flex items-center gap-2">
      <DatePicker
        ariaLabel="Tanggal mulai rentang transaksi"
        placeholder="Dari tanggal"
        max={end ?? today}
        value={start ?? null}
        onChange={handleStart}
        className="w-36"
      />
      <span className="text-muted-foreground text-sm">–</span>
      <DatePicker
        ariaLabel="Tanggal akhir rentang transaksi"
        placeholder="Sampai tanggal"
        min={start}
        max={today}
        value={end ?? null}
        onChange={handleEnd}
        className="w-36"
      />
    </div>
  );
}
