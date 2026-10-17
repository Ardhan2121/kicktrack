"use client";

import type { FieldType, FieldUnit } from "@repo/contracts/fields";
import type {
  ScheduleEntry,
  ScheduleEntryStatus,
} from "@repo/contracts/schedule";
import { Empty, EmptyHeader, EmptyTitle } from "@repo/ui/components/empty";
import { memo, useMemo, type ReactNode } from "react";

import type { DateTimeParts } from "@/lib/datetime";

import {
  formatHourLabel,
  getEntryPlacement,
  isSlotInPast,
  type ScheduleSlotSelection,
} from "../lib/schedule";

interface ScheduleTimelineProps {
  date: string;
  slots: string[];
  now?: DateTimeParts | null;
  fieldTypes: FieldType[];
  fieldUnits: FieldUnit[];
  entries: ScheduleEntry[];
  selectedSlot?: ScheduleSlotSelection;
  onSlotSelect: (selection: ScheduleSlotSelection) => void;
  onEntrySelect: (entry: ScheduleEntry) => void;
}

interface PositionedEntry {
  entry: ScheduleEntry;
  span: number;
}

interface ScheduleUnitRowProps {
  date: string;
  unit: FieldUnit;
  slots: string[];
  now?: DateTimeParts | null;
  entriesByStartIndex: Map<number, PositionedEntry>;
  selectedStartTime?: string;
  onSlotSelect: (selection: ScheduleSlotSelection) => void;
  onEntrySelect: (entry: ScheduleEntry) => void;
}

const emptyPositionedEntries = new Map<number, PositionedEntry>();

const statusStyles: Record<ScheduleEntryStatus, string> = {
  booked: "bg-primary text-primary-foreground hover:bg-primary/90",
  "checked-in": "bg-emerald-600 text-white hover:bg-emerald-600/90",
  completed: "bg-muted text-muted-foreground hover:bg-muted/80",
  "no-show": "bg-destructive/15 text-destructive hover:bg-destructive/25",
};

const statusLabels: Record<ScheduleEntryStatus, string> = {
  booked: "Booked",
  "checked-in": "Check-in",
  completed: "Selesai",
  "no-show": "No-show",
};

const ScheduleUnitRow = memo(function ScheduleUnitRow({
  date,
  unit,
  slots,
  now,
  entriesByStartIndex,
  selectedStartTime,
  onSlotSelect,
  onEntrySelect,
}: ScheduleUnitRowProps) {
  if (!unit.isActive) {
    return (
      <div
        className="text-muted-foreground/60 bg-muted/30 flex h-14 items-center justify-center border-b border-l px-2 text-center text-xs"
        style={{ gridColumn: `span ${slots.length} / span ${slots.length}` }}
      >
        Nonaktif
      </div>
    );
  }

  const covered = new Set<number>();
  const cells: ReactNode[] = [];

  for (let index = 0; index < slots.length; index += 1) {
    if (covered.has(index)) continue;

    const positionedEntry = entriesByStartIndex.get(index);
    if (positionedEntry) {
      const { entry, span } = positionedEntry;
      for (let offset = 1; offset < span; offset += 1) {
        covered.add(index + offset);
      }

      cells.push(
        <button
          key={`${unit.id}-${index}`}
          type="button"
          style={{ gridColumn: `span ${span} / span ${span}` }}
          title={`${entry.customerName} ${entry.startTime}-${entry.endTime} · ${statusLabels[entry.status]}`}
          aria-label={`${entry.customerName} ${entry.startTime}-${entry.endTime} ${statusLabels[entry.status]}`}
          className={`m-0.5 flex h-13 items-center rounded-lg px-2 text-left text-xs font-medium transition-colors duration-75 ${statusStyles[entry.status]}`}
          onClick={() => onEntrySelect(entry)}
        >
          <span className="block truncate">{entry.customerName}</span>
        </button>,
      );
      continue;
    }

    const slot = slots[index] ?? "08:00";
    const isSelected = selectedStartTime === slot;
    const isPast = now ? isSlotInPast(date, slot, now) : false;
    cells.push(
      <button
        key={`${unit.id}-${index}`}
        type="button"
        disabled={isPast}
        aria-label={
          isPast
            ? `Slot lewat ${unit.name} pukul ${slot}`
            : `Slot kosong ${unit.name} pukul ${slot}`
        }
        title={isPast ? "Waktu sudah lewat" : undefined}
        className={`m-0.5 h-13 rounded-lg border border-dashed px-1 text-[11px] font-normal transition-colors duration-75 ${
          isPast
            ? "bg-muted/40 text-muted-foreground/60 cursor-not-allowed"
            : isSelected
              ? "border-primary bg-primary/10 text-primary border-solid"
              : "border-border text-muted-foreground/40 hover:border-muted-foreground/40"
        }`}
        onClick={() =>
          onSlotSelect({ fieldUnitId: unit.id, date, startTime: slot })
        }
      >
        {isPast ? "Lewat" : "Kosong"}
      </button>,
    );
  }

  return cells;
});

export const ScheduleTimeline = memo(function ScheduleTimeline({
  date,
  slots,
  now,
  fieldUnits,
  entries,
  selectedSlot,
  onSlotSelect,
  onEntrySelect,
}: ScheduleTimelineProps) {
  const entriesByUnit = useMemo(() => {
    const result = new Map<string, Map<number, PositionedEntry>>();

    for (const entry of entries) {
      const placement = getEntryPlacement(entry, slots);
      if (!placement) continue;

      let unitEntries = result.get(entry.fieldUnitId);
      if (!unitEntries) {
        unitEntries = new Map();
        result.set(entry.fieldUnitId, unitEntries);
      }
      unitEntries.set(placement.startIndex, { entry, span: placement.span });
    }

    return result;
  }, [entries, slots]);

  if (slots.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Venue tutup</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  }

  if (fieldUnits.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Tidak ada lapangan</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex overflow-hidden rounded-xl border">
      <div className="bg-background z-10 w-36 shrink-0 border-r">
        <div className="bg-muted/60 border-b" aria-hidden="true">
          <div className="flex h-9 items-center px-3" />
        </div>
        {fieldUnits.map((unit) => (
          <div
            key={unit.id}
            className="bg-background flex h-14 flex-col justify-center border-b px-3 last:border-b-0"
          >
            <div className="flex items-center gap-1.5">
              {!unit.isActive && (
                <span className="bg-muted-foreground/40 size-1.5 shrink-0 rounded-full" />
              )}
              <p className="truncate text-sm font-medium">{unit.name}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain [contain:paint]">
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${slots.length}, minmax(4.75rem, 1fr))`,
            minWidth: `${slots.length * 4.75}rem`,
          }}
        >
          {slots.map((slot) => (
            <div
              key={slot}
              className="bg-muted/60 flex h-9 items-center justify-center border-b border-l px-1 text-center text-xs font-medium first:border-l-0"
            >
              {formatHourLabel(slot)}
            </div>
          ))}

          {fieldUnits.map((unit) => (
            <ScheduleUnitRow
              key={unit.id}
              date={date}
              unit={unit}
              slots={slots}
              now={now}
              entriesByStartIndex={
                entriesByUnit.get(unit.id) ?? emptyPositionedEntries
              }
              selectedStartTime={
                selectedSlot?.fieldUnitId === unit.id &&
                selectedSlot.date === date
                  ? selectedSlot.startTime
                  : undefined
              }
              onSlotSelect={onSlotSelect}
              onEntrySelect={onEntrySelect}
            />
          ))}
        </div>
      </div>
    </div>
  );
});
