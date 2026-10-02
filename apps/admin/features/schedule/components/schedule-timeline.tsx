"use client";

import type { FieldType, FieldUnit } from "@repo/contracts/fields";
import type {
  ScheduleEntry,
  ScheduleEntryStatus,
} from "@repo/contracts/schedule";
import { Badge } from "@repo/ui/components/badge";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@repo/ui/components/empty";
import { memo, useMemo, type ReactNode } from "react";

import {
  formatHourLabel,
  getEntryPlacement,
  type ScheduleSlotSelection,
} from "../lib/schedule";

interface ScheduleTimelineProps {
  date: string;
  slots: string[];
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
  entriesByStartIndex,
  selectedStartTime,
  onSlotSelect,
  onEntrySelect,
}: ScheduleUnitRowProps) {
  if (!unit.isActive) {
    return (
      <div
        className="text-muted-foreground bg-muted/30 flex h-14 items-center justify-center border-b border-l px-2 text-center text-xs"
        style={{ gridColumn: `span ${slots.length} / span ${slots.length}` }}
      >
        Tidak menerima booking baru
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
          className={`m-0.5 h-13 rounded-lg px-2 py-2 text-left text-xs font-medium transition-colors duration-75 ${statusStyles[entry.status]}`}
          onClick={() => onEntrySelect(entry)}
        >
          <span className="block truncate">{entry.customerName}</span>
          <span className="block text-[11px] opacity-80">
            {entry.startTime}-{entry.endTime} · {statusLabels[entry.status]}
          </span>
        </button>,
      );
      continue;
    }

    const slot = slots[index] ?? "08:00";
    const isSelected = selectedStartTime === slot;
    cells.push(
      <button
        key={`${unit.id}-${index}`}
        type="button"
        aria-label={`Slot kosong ${unit.name} pukul ${slot}`}
        className={`hover:border-primary hover:bg-primary/5 hover:text-primary m-0.5 h-13 rounded-lg border border-dashed px-1 text-[11px] transition-colors duration-75 hover:border-solid ${isSelected ? "border-primary bg-primary/10 text-primary border-solid" : "border-border text-muted-foreground/60"}`}
        onClick={() =>
          onSlotSelect({ fieldUnitId: unit.id, date, startTime: slot })
        }
      >
        Kosong
      </button>,
    );
  }

  return cells;
});

export const ScheduleTimeline = memo(function ScheduleTimeline({
  date,
  slots,
  fieldTypes,
  fieldUnits,
  entries,
  selectedSlot,
  onSlotSelect,
  onEntrySelect,
}: ScheduleTimelineProps) {
  const fieldTypeNames = useMemo(
    () =>
      new Map(fieldTypes.map((fieldType) => [fieldType.id, fieldType.name])),
    [fieldTypes],
  );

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
          <EmptyDescription>
            Tidak ada sesi pada tanggal ini karena venue tutup.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  if (fieldUnits.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Tidak ada lapangan</EmptyTitle>
          <EmptyDescription>
            Tidak ada unit lapangan untuk filter tipe ini.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex overflow-hidden rounded-xl border">
      <div className="bg-background z-10 w-36 shrink-0 border-r">
        <div className="bg-muted/60 flex h-9 items-center border-b px-3 text-xs font-medium">
          Lapangan
        </div>
        {fieldUnits.map((unit) => (
          <div
            key={unit.id}
            className="bg-background flex h-14 flex-col justify-center border-b px-3 last:border-b-0"
          >
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-medium">{unit.name}</p>
              {!unit.isActive && <Badge variant="secondary">Nonaktif</Badge>}
            </div>
            <p className="text-muted-foreground text-xs">
              {fieldTypeNames.get(unit.fieldTypeId) ?? "-"}
            </p>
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
