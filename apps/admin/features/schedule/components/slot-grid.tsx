"use client";

import type { FieldType, FieldUnit } from "@repo/contracts/fields";
import type {
  ScheduleEntry,
  ScheduleEntryStatus,
} from "@repo/contracts/schedule";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import { Empty, EmptyHeader, EmptyTitle } from "@repo/ui/components/empty";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { DateTimeParts } from "@/lib/datetime";
import { BOOKING_STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

import {
  entriesOverlap,
  formatHourLabel,
  getEntryPlacement,
  isSlotInPast,
  minutesToTime,
  parseTimeToMinutes,
  type SlotSelection,
} from "../lib/schedule";

interface SlotGridBaseProps {
  date: string;
  slots: string[];
  now?: DateTimeParts | null;
  fieldTypes: FieldType[];
  fieldUnits: FieldUnit[];
  entries: ScheduleEntry[];
}

interface SlotGridSelectProps extends SlotGridBaseProps {
  variant: "select";
  sessionCount: number;
  selection?: SlotSelection;
  onSelectionChange: (selection?: SlotSelection) => void;
}

interface SlotGridPreviewProps extends SlotGridBaseProps {
  variant: "preview";
  selectedSlot?: SlotSelection;
  onSlotSelect: (selection: SlotSelection) => void;
  onEntrySelect: (entry: ScheduleEntry) => void;
}

export type SlotGridProps = SlotGridSelectProps | SlotGridPreviewProps;

interface PositionedEntry {
  entry: ScheduleEntry;
  span: number;
}

const statusStyles: Record<ScheduleEntryStatus, string> = {
  booked: "bg-primary text-primary-foreground hover:bg-primary/90",
  "checked-in": "bg-emerald-600 text-white hover:bg-emerald-600/90",
  completed: "bg-muted text-muted-foreground hover:bg-muted/80",
  "no-show": "bg-destructive/15 text-destructive hover:bg-destructive/25",
};

const statusLabels: Record<ScheduleEntryStatus, string> =
  BOOKING_STATUS_LABELS;

const statusDots: Record<ScheduleEntryStatus, string> = {
  booked: "bg-primary",
  "checked-in": "bg-emerald-600",
  completed: "bg-muted-foreground/40",
  "no-show": "bg-destructive/60",
};

const cellMotionBase =
  "touch-manipulation transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97]";

const entryStatuses = Object.keys(statusStyles) as ScheduleEntryStatus[];

function SelectLegend() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant="outline">Kosong</Badge>
      <Badge>Dipilih</Badge>
      <Badge variant="secondary">Terisi</Badge>
      <Badge variant="secondary">Lewat</Badge>
    </div>
  );
}

function PreviewLegend() {
  return (
    <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
      <span className="flex items-center gap-1.5">
        <span className="border-border size-2.5 rounded-sm border border-dashed" />
        Kosong
      </span>
      <span className="flex items-center gap-1.5">
        <span className="bg-muted-foreground/25 size-2.5 rounded-sm" />
        Lewat
      </span>
      {entryStatuses.map((status) => (
        <span key={status} className="flex items-center gap-1.5">
          <span className={cn("size-2.5 rounded-sm", statusDots[status])} />
          {statusLabels[status]}
        </span>
      ))}
    </div>
  );
}

export const SlotGrid = memo(function SlotGrid(props: SlotGridProps) {
  const { date, fieldTypes, fieldUnits, entries, now, slots } = props;
  const isSelect = props.variant === "select";
  const isPreview = props.variant === "preview";

  const sessionCount = isSelect ? props.sessionCount : 1;
  const selection = isSelect ? props.selection : undefined;
  const onSelectionChange = isSelect ? props.onSelectionChange : undefined;
  const selectedSlot = isPreview ? props.selectedSlot : undefined;
  const onSlotSelect = isPreview ? props.onSlotSelect : undefined;
  const onEntrySelect = isPreview ? props.onEntrySelect : undefined;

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

  const reduceMotion = useReducedMotion();

  const openMinutes =
    slots.length > 0 ? parseTimeToMinutes(slots[0] ?? "08:00") : 0;
  const nowMinute =
    now && now.date === date ? parseTimeToMinutes(now.time) : null;
  const nowFraction =
    isPreview && nowMinute !== null && slots.length > 0
      ? (nowMinute - openMinutes) / (slots.length * 60)
      : null;
  const showNowLine =
    nowFraction !== null && nowFraction >= 0 && nowFraction <= 1;

  const scrollRef = useRef<HTMLDivElement>(null);
  const lastScrollLeftRef = useRef(0);
  const userScrolledRef = useRef(false);
  const programmaticUntilRef = useRef(0);
  const nowFractionRef = useRef(nowFraction);
  nowFractionRef.current = nowFraction;
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 1);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
  }, []);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (Date.now() > programmaticUntilRef.current) {
      userScrolledRef.current = true;
    }
    lastScrollLeftRef.current = el.scrollLeft;
    updateScrollState();
  }, [updateScrollState]);

  const setProgrammaticScroll = useCallback(
    (left: number) => {
      const el = scrollRef.current;
      if (!el) return;
      programmaticUntilRef.current = Date.now() + 700;
      el.scrollTo({
        left,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    },
    [reduceMotion],
  );

  const scrollToColumns = useCallback(
    (count: number) => {
      const el = scrollRef.current;
      if (!el) return;
      const columnWidth = (4.75 * 16);
      setProgrammaticScroll(el.scrollLeft + count * columnWidth);
    },
    [setProgrammaticScroll],
  );

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (userScrolledRef.current) {
      el.scrollLeft = lastScrollLeftRef.current;
      lastScrollLeftRef.current = el.scrollLeft;
      updateScrollState();
      return;
    }
    const fraction = nowFractionRef.current;
    if (fraction !== null) {
      const left = fraction * el.scrollWidth - el.clientWidth * 0.5;
      setProgrammaticScroll(Math.max(0, left));
    }
    updateScrollState();
    // Hanya jalankan saat tanggal berubah (bukan tiap tick jam)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  if (slots.length === 0) {
    if (isPreview) {
      return (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Venue tutup</EmptyTitle>
          </EmptyHeader>
        </Empty>
      );
    }
    return (
      <div className="rounded-xl border border-dashed p-6 text-center">
        <p className="font-medium">Venue tutup</p>
        <p className="text-muted-foreground text-sm">
          Pilih tanggal lain untuk melihat slot yang tersedia.
        </p>
      </div>
    );
  }

  if (isPreview && fieldUnits.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Tidak ada lapangan</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  }

  const typeGroups = fieldTypes
    .map((fieldType) => ({
      fieldType,
      units: fieldUnits.filter(
        (unit) =>
          unit.fieldTypeId === fieldType.id && (isPreview || unit.isActive),
      ),
    }))
    .filter((group) => group.fieldType.isActive && group.units.length > 0);

  const selectedStartIndex = selection
    ? slots.indexOf(selection.startTime)
    : -1;

  function renderSelectCells(unit: FieldUnit, fieldType: FieldType) {
    return slots.map((slot, slotIndex) => {
      // Cek seluruh rentang (slot → slot+durasi), bukan 1 jam:
      // booking 16:00-17:00 memblokir start 15:00 durasi 2 sesi.
      const rangeEnd = minutesToTime(
        parseTimeToMinutes(slot) + sessionCount * 60,
      );
      const blockingEntry = entries.find(
        (entry) =>
          entry.fieldUnitId === unit.id &&
          entry.status !== "no-show" &&
          entriesOverlap(entry.startTime, entry.endTime, slot, rangeEnd),
      );
      const isSelected =
        selection?.fieldUnitId === unit.id &&
        selectedStartIndex >= 0 &&
        slotIndex >= selectedStartIndex &&
        slotIndex < selectedStartIndex + sessionCount;
      const isSelectionStart =
        selection?.fieldUnitId === unit.id && selection.startTime === slot;
      const isAvailable = !blockingEntry;
      const isPast = now ? isSlotInPast(date, slot, now) : false;
      const isDisabled = isPast || (!isAvailable && !isSelected);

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
                : "Kosong · klik untuk cek ketersediaan"
          }
          className={cn(
            cellMotionBase,
            "flex h-14 min-w-0 flex-col items-center justify-center border-b border-l px-1 text-center text-xs first:border-l-0",
            isAvailable &&
              !isSelected &&
              !isPast &&
              "hover:bg-primary/10 hover:text-primary",
            isSelected &&
              !isPast &&
              "bg-primary text-primary-foreground hover:bg-primary/90",
            isPast && "bg-muted/40 text-muted-foreground/60 cursor-not-allowed",
            !isAvailable &&
              !isSelected &&
              !isPast &&
              "bg-muted/40 text-muted-foreground cursor-not-allowed",
          )}
          onClick={() => {
            if (isPast) return;
            if (isSelectionStart) {
              onSelectionChange?.(undefined);
              return;
            }
            if (!isAvailable) return;
            onSelectionChange?.({
              fieldTypeId: fieldType.id,
              fieldUnitId: unit.id,
              startTime: slot,
            });
          }}
        >
          {isSelected && !isPast ? (
            <>
              <span className="font-medium">Dipilih</span>
              {isSelectionStart ? <span>{sessionCount} sesi</span> : null}
            </>
          ) : blockingEntry ? (
            <span className="w-full truncate px-1">
              {blockingEntry.customerName}
            </span>
          ) : isPast ? (
            <span>Lewat</span>
          ) : (
            <span className="font-medium">Kosong</span>
          )}
        </button>
      );
    });
  }

  function renderPreviewCells(unit: FieldUnit) {
    const covered = new Set<number>();
    const cells: ReactNode[] = [];
    const unitEntries = entriesByUnit.get(unit.id);

    for (let index = 0; index < slots.length; index += 1) {
      if (covered.has(index)) continue;

      const positionedEntry = unitEntries?.get(index);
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
            className={cn(
              cellMotionBase,
              "m-0.5 relative flex h-13 items-center rounded-lg px-2 text-left text-xs font-medium",
              statusStyles[entry.status],
            )}
            onClick={() => onEntrySelect?.(entry)}
          >
            <span className="block truncate">{entry.customerName}</span>
          </button>,
        );
        continue;
      }

      const slot = slots[index] ?? "08:00";
      const isSelected =
        selectedSlot?.fieldUnitId === unit.id &&
        selectedSlot.startTime === slot;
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
          className={cn(
            cellMotionBase.replace(" active:scale-[0.97]", ""),
            "m-0.5 h-13 rounded-lg border border-dashed px-1 text-[11px] font-normal",
            isPast
              ? "bg-muted/40 text-muted-foreground/60 cursor-not-allowed"
              : isSelected
                ? "relative border-primary bg-primary/10 text-primary border-solid active:scale-[0.97]"
                : "border-border text-muted-foreground/40 hover:border-muted-foreground/40 active:scale-[0.97]",
          )}
          onClick={() =>
            onSlotSelect?.({
              fieldTypeId: unit.fieldTypeId,
              fieldUnitId: unit.id,
              startTime: slot,
            })
          }
        >
          {isPast ? "Lewat" : "Kosong"}
          {isSelected ? (
            <motion.span
              aria-hidden
              initial={reduceMotion ? false : { opacity: 0, scale: 1.25 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 28 }}
              className="pointer-events-none absolute -inset-[3px] rounded-lg border-2 border-primary"
            />
          ) : null}
        </button>,
      );
    }

    return cells;
  }

  return (
    <div key={date} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {isSelect ? <SelectLegend /> : <PreviewLegend />}
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="size-7"
            disabled={!canScrollLeft}
            aria-label="Geser jadwal ke kiri"
            onClick={() => scrollToColumns(-3)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-7"
            disabled={!canScrollRight}
            aria-label="Geser jadwal ke kanan"
            onClick={() => scrollToColumns(3)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>

      <div className="flex overflow-hidden rounded-xl border">
        <div className="bg-background w-32 shrink-0 border-r">
          <div className="bg-muted flex h-9 items-center border-b px-3 text-xs font-medium">
            Lapangan
          </div>
          {typeGroups.map(({ fieldType, units }) => (
            <Fragment key={fieldType.id}>
              <div className="bg-muted/40 text-muted-foreground flex h-9 items-center border-b px-3 text-xs font-medium">
                {fieldType.name}
              </div>
              {units.map((unit) => (
                <div
                  key={unit.id}
                  className="flex h-14 items-center border-b px-3"
                >
                  <span className="truncate text-sm font-medium">
                    {unit.name}
                  </span>
                </div>
              ))}
            </Fragment>
          ))}
        </div>

        <div className="min-w-0 relative flex-1">
          {canScrollLeft ? (
            <div
              aria-hidden
              className="from-background pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r to-transparent"
            />
          ) : null}
          {canScrollRight ? (
            <div
              aria-hidden
              className="from-background pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l to-transparent"
            />
          ) : null}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="overflow-x-auto overscroll-x-contain"
          >
          <div
            className="relative grid"
            style={{
              gridTemplateColumns: `repeat(${slots.length}, minmax(4.75rem, 1fr))`,
              minWidth: `${slots.length * 4.75}rem`,
            }}
          >
            {slots.map((slot) => (
              <div
                key={slot}
                className="bg-muted flex h-9 items-center justify-center border-b border-l px-1 text-center text-xs font-medium first:border-l-0"
              >
                {formatHourLabel(slot)}
              </div>
            ))}

            {typeGroups.map(({ fieldType, units }) => (
              <Fragment key={fieldType.id}>
                <div
                  className="bg-muted/40 h-9 border-b"
                  style={{ gridColumn: "1 / -1" }}
                  aria-hidden="true"
                />
                {units.map((unit) => (
                  <div key={unit.id} className="contents">
                    {!unit.isActive ? (
                      <div
                        className="bg-muted/30 text-muted-foreground/60 flex h-14 items-center justify-center border-b px-2 text-center text-xs"
                        style={{ gridColumn: "1 / -1" }}
                      >
                        Nonaktif
                      </div>
                    ) : isSelect ? (
                      renderSelectCells(unit, fieldType)
                    ) : (
                      renderPreviewCells(unit)
                    )}
                  </div>
                ))}
              </Fragment>
            ))}
            {showNowLine ? (
              <div
                aria-hidden
                className="pointer-events-none absolute top-9 bottom-0 z-10"
                style={{ left: `calc(${(nowFraction ?? 0) * 100}% - 1px)` }}
              >
                <div className="h-full w-0.5 bg-primary/70" />
                <div className="absolute -top-1 left-1/2 -translate-x-1/2">
                  <span className="relative block size-2 rounded-full bg-primary">
                    {!reduceMotion ? (
                      <motion.span
                        className="absolute inset-0 rounded-full bg-primary/40"
                        animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeOut",
                        }}
                      />
                    ) : null}
                  </span>
                </div>
              </div>
            ) : null}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
});
