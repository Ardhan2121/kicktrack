"use client";

import type { UpdateVenueSettingsFormValues } from "@repo/contracts/venue";
import { Button } from "@repo/ui/components/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@repo/ui/components/popover";
import {
  TimePicker,
  TimePickerColumn,
  TimePickerColumns,
} from "@repo/ui/components/reui/time-picker";
import { ClockIcon } from "lucide-react";
import { memo, useState } from "react";
import type { Control } from "react-hook-form";
import { useController } from "react-hook-form";

/* Opsi kolom tampil sebagai jam utuh ("08:00"), bukan angka tok ("08"). */
const TIME_PICKER_I18N_ID = {
  functions: {
    formatSegment: (value: number, unit: "hour" | "minute" | "second") =>
      unit === "hour"
        ? `${String(value).padStart(2, "0")}:00`
        : String(value).padStart(2, "0"),
  },
};

interface OperatingHoursRangePickerProps {
  control: Control<UpdateVenueSettingsFormValues>;
  index: number;
  disabled?: boolean;
  invalid?: boolean;
  labelledBy?: string;
}

export const OperatingHoursRangePicker = memo(
  function OperatingHoursRangePicker({
    control,
    index,
    disabled = false,
    invalid = false,
    labelledBy,
  }: OperatingHoursRangePickerProps) {
  const [open, setOpen] = useState(false);
  const { field: openField } = useController({
    control,
    name: `operatingHours.${index}.openTime`,
  });
  const { field: closeField } = useController({
    control,
    name: `operatingHours.${index}.closeTime`,
  });

  const label =
    openField.value && closeField.value
      ? `${openField.value} – ${closeField.value}`
      : "Pilih jam";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          aria-invalid={invalid}
          aria-labelledby={labelledBy}
          className="min-w-0 flex-1 justify-between font-normal tabular-nums"
        >
          <span className="truncate">{label}</span>
          <ClockIcon
            data-icon="inline-end"
            aria-hidden="true"
            className="text-muted-foreground flex"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-2">
        <div className="flex divide-x">
          <TimePicker
            value={openField.value}
            onValueChange={openField.onChange}
            granularity="hour"
            hourCycle={24}
            max={closeField.value ?? undefined}
            disabled={disabled}
            i18n={TIME_PICKER_I18N_ID}
          >
            <TimePickerColumns>
              <TimePickerColumn type="hour" label="Buka" />
            </TimePickerColumns>
          </TimePicker>
          <TimePicker
            value={closeField.value}
            onValueChange={closeField.onChange}
            granularity="hour"
            hourCycle={24}
            min={openField.value ?? undefined}
            disabled={disabled}
            i18n={TIME_PICKER_I18N_ID}
          >
            <TimePickerColumns>
              <TimePickerColumn type="hour" label="Tutup" />
            </TimePickerColumns>
          </TimePicker>
        </div>
      </PopoverContent>
    </Popover>
  );
});
