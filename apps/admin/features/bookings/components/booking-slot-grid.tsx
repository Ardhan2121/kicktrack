"use client";

import type { FieldType, FieldUnit } from "@repo/contracts/fields";
import type { ScheduleEntry } from "@repo/contracts/schedule";
import {
  entriesOverlap,
  formatHourLabel,
  isSlotInPast,
  minutesToTime,
  parseTimeToMinutes,
} from "@/features/schedule/lib/schedule";
import type { DateTimeParts } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { Badge } from "@repo/ui/components/badge";

export interface BookingSlotSelection {
  fieldTypeId: string;
  fieldUnitId: string;
  startTime: string;
}

interface BookingSlotGridProps {
  date: string;
  sessionCount: number;
  slots: string[];
  now?: DateTimeParts | null;
  fieldTypes: FieldType[];
  fieldUnits: FieldUnit[];
  entries: ScheduleEntry[];
  selection?: BookingSlotSelection;
  onSelectionChange: (selection?: BookingSlotSelection) => void;
}

export function BookingSlotGrid({
  date,
  sessionCount,
  slots,
  now,
  fieldTypes,
  fieldUnits,
  entries,
  selection,
  onSelectionChange,
}: BookingSlotGridProps) {
  if (slots.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-6 text-center">
        <p className="font-medium">Venue tutup</p>
        <p className="text-muted-foreground text-sm">
          Pilih tanggal lain untuk melihat slot yang tersedia.
        </p>
      </div>
    );
  }

  const selectedStartIndex = selection
    ? slots.indexOf(selection.startTime)
    : -1;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Badge variant="outline">Kosong</Badge>
        <Badge>Dipilih</Badge>
        <Badge variant="secondary">Terisi</Badge>
        <Badge variant="secondary">Tidak tersedia</Badge>
        <Badge variant="secondary">Lewat</Badge>
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <div
          className="grid"
          style={{
            gridTemplateColumns: `9rem repeat(${slots.length}, minmax(5rem, 1fr))`,
            minWidth: `${9 + slots.length * 5}rem`,
          }}
        >
          <div className="bg-muted sticky left-0 z-10 flex h-10 items-center border-b px-3 text-xs font-medium">
            Lapangan
          </div>
          {slots.map((slot) => (
            <div
              key={slot}
              className="bg-muted flex h-10 items-center justify-center border-b border-l px-2 text-xs font-medium"
            >
              {formatHourLabel(slot)}
            </div>
          ))}

          {fieldTypes.map((fieldType) => {
            const typeUnits = fieldUnits.filter(
              (unit) => unit.isActive && unit.fieldTypeId === fieldType.id,
            );
            if (!fieldType.isActive || typeUnits.length === 0) return null;

            return (
              <div key={fieldType.id} className="contents">
                <div
                  className="bg-muted/60 flex h-10 items-center gap-2 border-b px-3"
                  style={{ gridColumn: "1 / -1" }}
                >
                  <span className="font-medium">{fieldType.name}</span>
                  <span className="text-muted-foreground text-xs">
                    {typeUnits.length} lapangan
                  </span>
                </div>

                {typeUnits.map((unit) => (
                  <div key={unit.id} className="contents">
                    <div className="bg-background sticky left-0 z-10 flex h-16 flex-col justify-center border-b px-3">
                      <span className="font-medium">{unit.name}</span>
                      <span className="text-muted-foreground text-xs">
                        {fieldType.name}
                      </span>
                    </div>

                    {slots.map((slot, slotIndex) => {
                      // Cek seluruh rentang (slot → slot+durasi), bukan 1 jam:
                      // booking 16:00-17:00 memblokir start 15:00 durasi 2 sesi.
                      const rangeEnd = minutesToTime(
                        parseTimeToMinutes(slot) + sessionCount * 60,
                      );
                      const blockingEntry = entries.find(
                        (entry) =>
                          entry.fieldUnitId === unit.id &&
                          entry.status !== "no-show" &&
                          entriesOverlap(
                            entry.startTime,
                            entry.endTime,
                            slot,
                            rangeEnd,
                          ),
                      );
                      const isSelected =
                        selection?.fieldUnitId === unit.id &&
                        selectedStartIndex >= 0 &&
                        slotIndex >= selectedStartIndex &&
                        slotIndex < selectedStartIndex + sessionCount;
                      const isSelectionStart =
                        selection?.fieldUnitId === unit.id &&
                        selection.startTime === slot;
                      const isAvailable = !blockingEntry;
                      const isPast = now
                        ? isSlotInPast(date, slot, now)
                        : false;
                      const isDisabled =
                        isPast || (!isAvailable && !isSelected);

                      return (
                        <button
                          key={`${unit.id}-${slot}`}
                          type="button"
                          disabled={isDisabled}
                          aria-pressed={isSelected && !isPast}
                          title={
                            isPast && !blockingEntry
                              ? "Waktu sudah lewat"
                              : blockingEntry
                                ? `${blockingEntry.customerName} · ${blockingEntry.startTime}-${blockingEntry.endTime}`
                                : "Kosong · klik untuk lihat harga"
                          }
                          className={cn(
                            "flex h-16 min-w-0 flex-col items-center justify-center border-b border-l px-1 text-center text-xs transition-colors duration-75",
                            isAvailable &&
                              !isSelected &&
                              !isPast &&
                              "hover:bg-primary/10 hover:text-primary",
                            isSelected &&
                              !isPast &&
                              "bg-primary text-primary-foreground hover:bg-primary/90",
                            isPast &&
                              "bg-muted/40 text-muted-foreground/60 cursor-not-allowed",
                            !isAvailable &&
                              !isSelected &&
                              !isPast &&
                              "bg-muted/40 text-muted-foreground cursor-not-allowed",
                          )}
                          onClick={() => {
                            if (isPast) return;
                            if (isSelectionStart) {
                              onSelectionChange(undefined);
                              return;
                            }
                            if (!isAvailable) return;
                            onSelectionChange({
                              fieldTypeId: fieldType.id,
                              fieldUnitId: unit.id,
                              startTime: slot,
                            });
                          }}
                        >
                          {isSelected && !isPast ? (
                            <>
                              <span className="font-medium">Dipilih</span>
                              {isSelectionStart ? (
                                <span>{sessionCount} sesi</span>
                              ) : null}
                            </>
                          ) : blockingEntry ? (
                            <span className="w-full truncate px-1">
                              {blockingEntry.customerName}
                            </span>
                          ) : isPast ? (
                            <span>Lewat</span>
                          ) : isAvailable ? (
                            <span className="font-medium">Kosong</span>
                          ) : (
                            <span>Tidak tersedia</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
