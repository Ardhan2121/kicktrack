"use client";

import type { FieldType } from "@repo/contracts/fields";
import { Button } from "@repo/ui/components/button";
import { DatePicker } from "@repo/ui/components/date-picker";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import { CalendarPlus, ChevronLeft, ChevronRight } from "lucide-react";
import { memo } from "react";

import { addDays } from "../lib/schedule";

interface ScheduleToolbarProps {
  date: string;
  fieldTypeId: string;
  fieldTypes: FieldType[];
  onDateChange: (date: string) => void;
  onFieldTypeChange: (fieldTypeId: string) => void;
  // Ada ketika kasir sudah memilih slot ( label "16.00-18.00 · 2 sesi" ).
  bookingSummary?: string;
  onOpenBooking?: () => void;
}

export const ScheduleToolbar = memo(function ScheduleToolbar({
  date,
  fieldTypeId,
  fieldTypes,
  onDateChange,
  onFieldTypeChange,
  bookingSummary,
  onOpenBooking,
}: ScheduleToolbarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Hari sebelumnya"
          onClick={() => onDateChange(addDays(date, -1))}
        >
          <ChevronLeft />
        </Button>
        <DatePicker
          value={date}
          ariaLabel="Tanggal jadwal"
          className="w-40"
          onChange={(nextDate) => {
            if (nextDate) onDateChange(nextDate);
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Hari berikutnya"
          onClick={() => onDateChange(addDays(date, 1))}
        >
          <ChevronRight />
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Select value={fieldTypeId} onValueChange={onFieldTypeChange}>
          <SelectTrigger className="w-full sm:w-48" aria-label="Filter tipe">
            <SelectValue placeholder="Semua tipe" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">Semua tipe</SelectItem>
              {fieldTypes.map((fieldType) => (
                <SelectItem key={fieldType.id} value={fieldType.id}>
                  {fieldType.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        {bookingSummary && onOpenBooking ? (
          <Button type="button" onClick={onOpenBooking}>
            <CalendarPlus data-icon="inline-start" />
            Booking {bookingSummary}
          </Button>
        ) : null}
      </div>
    </div>
  );
});
