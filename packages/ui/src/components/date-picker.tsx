"use client";

import * as React from "react";
import { CalendarIcon, ChevronDownIcon, X } from "lucide-react";
import { cn } from "cn";
import { id as localeID } from "react-day-picker/locale";

import {
  formatSingleDateLabel,
  parseDateString,
  toDateString,
} from "../lib/date";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface DatePickerProps {
  value?: string | null;
  onChange?: (value: string | undefined) => void;
  min?: string | null;
  max?: string | null;
  placeholder?: string;
  clearable?: boolean;
  id?: string;
  className?: string;
  disabled?: boolean;
  align?: "start" | "center" | "end";
  defaultMonth?: Date;
  ariaLabel?: string;
}

function DatePicker({
  value,
  onChange,
  min,
  max,
  placeholder = "Pilih tanggal",
  clearable = false,
  id,
  className,
  disabled,
  align = "start",
  defaultMonth,
  ariaLabel,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  const selected = parseDateString(value ?? "");
  const minDate = min ? parseDateString(min) : undefined;
  const maxDate = max ? parseDateString(max) : undefined;

  const label = value ? formatSingleDateLabel(value) : "";
  const showClear = clearable && Boolean(value);

  function handleSelect(date: Date | undefined) {
    onChange?.(date ? toDateString(date) : undefined);
    setOpen(false);
  }

  function handleClear() {
    onChange?.(undefined);
    setOpen(false);
  }

  const effectiveDefaultMonth =
    defaultMonth ?? (selected ? undefined : minDate);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (!next) setOpen(false);
        else setOpen(true);
      }}
    >
      <div className={cn("relative", className)}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            disabled={disabled}
            aria-label={ariaLabel}
            className="border-border bg-input/50 hover:bg-muted dark:bg-transparent dark:hover:bg-input/30 h-9 w-full gap-1.5 justify-between rounded-3xl px-3 text-sm font-normal md:text-sm"
          >
            <span className="flex items-center gap-1.5 truncate">
              <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
              <span
                className={cn("truncate", !label && "text-muted-foreground")}
              >
                {label || placeholder}
              </span>
            </span>
            <ChevronDownIcon
              className={cn(
                "size-4 shrink-0 text-muted-foreground opacity-70",
                showClear && "invisible",
              )}
            />
          </Button>
        </PopoverTrigger>
        {showClear ? (
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            aria-label="Hapus tanggal"
            className="absolute right-2 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
          >
            <X className="size-3" />
          </button>
        ) : null}
      </div>
      <PopoverContent align={align} className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={effectiveDefaultMonth}
          disabled={[
            ...(minDate ? [{ before: minDate }] : []),
            ...(maxDate ? [{ after: maxDate }] : []),
          ]}
          captionLayout="dropdown"
          locale={localeID}
          onSelect={handleSelect}
        />
      </PopoverContent>
    </Popover>
  );
}

export { DatePicker };
