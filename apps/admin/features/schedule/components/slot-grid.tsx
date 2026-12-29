"use client";

import type { FieldType, FieldUnit } from "@repo/contracts/fields";
import type { ScheduleEntry } from "@repo/contracts/schedule";

import { Button } from "@repo/ui/components/button";
import { Empty, EmptyHeader, EmptyTitle } from "@repo/ui/components/empty";
import { Kbd, KbdGroup } from "@repo/ui/components/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@repo/ui/components/tooltip";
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

import { NowMarker } from "@/components/now-marker";
import type { DateTimeParts } from "@/lib/datetime";
import {
  BOOKING_STATUS_KEYS,
  BOOKING_STATUS_BLOCK_STYLES,
  BOOKING_STATUS_DOT_STYLES,
} from "@/lib/booking-status-styles";
import { BOOKING_STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

import {
  formatHourLabel,
  getEntryPlacement,
  isSlotInPast,
  parseTimeToMinutes,
  type SlotAnchor,
  type SlotSelection,
} from "../lib/schedule";

interface SlotGridProps {
  date: string;
  slots: string[];
  now?: DateTimeParts | null;
  timeZone: string;
  fieldTypes: FieldType[];
  fieldUnits: FieldUnit[];
  entries: ScheduleEntry[];
  selectedSlot?: SlotSelection;
  onSlotSelect: (selection: SlotAnchor, options: { shiftKey: boolean }) => void;
  onEntrySelect: (entry: ScheduleEntry) => void;
}

interface PositionedEntry {
  entry: ScheduleEntry;
  span: number;
}

const statusStyles = BOOKING_STATUS_BLOCK_STYLES;
const statusDots = BOOKING_STATUS_DOT_STYLES;
const statusLabels = BOOKING_STATUS_LABELS;

// Hover (warna) respons instan 100ms; press/release transform asimetris —
// lepas dengan back-out overshoot agar terasa "bounce" (prinsip micro-interaction).
const cellMotionBase =
  "touch-manipulation [transition:background-color_100ms_ease-out,border-color_100ms_ease-out,color_100ms_ease-out,transform_300ms_cubic-bezier(0.34,1.56,0.64,1)]";

const cellPress = "active:scale-[0.96]";

const entryStatuses = BOOKING_STATUS_KEYS;

function CellTooltip({
  content,
  children,
}: {
  content?: ReactNode;
  children: ReactNode;
}) {
  if (!content) return <>{children}</>;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="top" sideOffset={6} className="max-w-56">
        {content}
      </TooltipContent>
    </Tooltip>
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
  const { date, fieldTypes, fieldUnits, entries, now, slots, timeZone } = props;
  const selectedSlot = props.selectedSlot;
  const onSlotSelect = props.onSlotSelect;
  const onEntrySelect = props.onEntrySelect;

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
    nowMinute !== null && slots.length > 0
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
      const columnWidth = 4.75 * 16;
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
    return (
      <div className="rounded-xl border border-dashed p-6 text-center">
        <p className="font-medium">Venue tutup</p>
        <p className="text-muted-foreground text-sm">
          Pilih tanggal lain untuk melihat slot yang tersedia.
        </p>
      </div>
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

  const typeGroups = fieldTypes
    .map((fieldType) => ({
      fieldType,
      units: fieldUnits.filter((unit) => unit.fieldTypeId === fieldType.id),
    }))
    .filter((group) => group.fieldType.isActive && group.units.length > 0);

  const selectedStartIndex = selectedSlot
    ? slots.indexOf(selectedSlot.startTime)
    : -1;
  const selectedSessionCount = selectedSlot?.sessionCount ?? 1;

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
          <CellTooltip
            key={`${unit.id}-${index}`}
            content={
              <span className="flex flex-col gap-0.5 text-left">
                <span className="font-medium">{entry.customerName}</span>
                <span className="tabular-nums opacity-80">
                  {formatHourLabel(entry.startTime)}–
                  {formatHourLabel(entry.endTime)} ·{" "}
                  {statusLabels[entry.status]}
                </span>
              </span>
            }
          >
            <button
              type="button"
              style={{ gridColumn: `span ${span} / span ${span}` }}
              aria-label={`${entry.customerName} ${entry.startTime}-${entry.endTime} ${statusLabels[entry.status]}`}
              className={cn(
                cellMotionBase,
                cellPress,
                "relative m-0.5 flex h-13 items-center rounded-lg px-2 text-left text-xs font-medium",
                statusStyles[entry.status],
              )}
              onClick={() => onEntrySelect?.(entry)}
            >
              <span className="block truncate">{entry.customerName}</span>
            </button>
          </CellTooltip>,
        );
        continue;
      }

      const slot = slots[index] ?? "08:00";
      const isPast = now ? isSlotInPast(date, slot, now) : false;
      const isSelectionStart =
        selectedSlot?.fieldUnitId === unit.id &&
        selectedSlot.startTime === slot;
      const isSelected =
        selectedSlot?.fieldUnitId === unit.id &&
        selectedStartIndex >= 0 &&
        index >= selectedStartIndex &&
        index < selectedStartIndex + selectedSessionCount;
      const tooltipContent = isPast
        ? "Waktu sudah lewat"
        : isSelectionStart
          ? selectedSessionCount > 1
            ? "Klik lagi untuk buka booking"
            : "Tahan Shift + klik slot lain untuk memperpanjang"
          : undefined;

      cells.push(
        <CellTooltip key={`${unit.id}-${index}`} content={tooltipContent}>
          <button
            type="button"
            aria-disabled={isPast}
            aria-label={
              isPast
                ? `Slot lewat ${unit.name} pukul ${slot}`
                : isSelected
                  ? `Dipilih ${unit.name} pukul ${slot}`
                  : `Slot kosong ${unit.name} pukul ${slot}`
            }
            className={cn(
              cellMotionBase,
              "m-0.5 h-13 rounded-lg border border-dashed px-1 text-[11px] font-normal",
              isPast
                ? "bg-muted/40 text-muted-foreground/60 cursor-not-allowed"
                : isSelectionStart
                  ? // Cell awal: border transparan, ring animasi jadi satu-satunya border.
                    cn(
                      cellPress,
                      "bg-primary/10 text-primary relative border-transparent",
                    )
                  : isSelected
                    ? // Cell lanjutan dalam batch: tanpa ring luar agar tidak tabrakan
                      // dengan tetangga; cukup border solid + flash menjalar.
                      cn(
                        cellPress,
                        "border-primary bg-primary/10 text-primary relative",
                      )
                    : cn(
                        cellPress,
                        "border-border text-muted-foreground/40 hover:border-muted-foreground/40",
                      ),
            )}
            onClick={(event) => {
              if (isPast) return;
              onSlotSelect(
                {
                  fieldTypeId: unit.fieldTypeId,
                  fieldUnitId: unit.id,
                  startTime: slot,
                },
                { shiftKey: event.shiftKey },
              );
            }}
          >
            {isSelectionStart && selectedSessionCount > 1
              ? `${selectedSessionCount} sesi`
              : isPast
                ? "Lewat"
                : "Kosong"}
            {isSelectionStart ? (
              <motion.span
                aria-hidden
                initial={reduceMotion ? false : { opacity: 0, scale: 1.25 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={
                  reduceMotion
                    ? { duration: 0.15 }
                    : { type: "spring", stiffness: 380, damping: 18 }
                }
                className="border-primary pointer-events-none absolute -inset-[3px] rounded-lg border-2"
              />
            ) : null}
            {isSelected && !isSelectionStart && !reduceMotion ? (
              <motion.span
                aria-hidden
                initial={{ opacity: 0.5, scale: 0.9 }}
                animate={{ opacity: 0, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 20,
                  // Batch (Shift+klik): flash "menjalar" dari slot awal.
                  delay: (index - selectedStartIndex) * 0.035,
                }}
                className="bg-primary/40 pointer-events-none absolute inset-0 rounded-md"
              />
            ) : null}
          </button>
        </CellTooltip>,
      );
    }

    return cells;
  }

  return (
    <div key={date} className="flex flex-col gap-4">
      <TooltipProvider delayDuration={200}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PreviewLegend />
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

          <div className="relative min-w-0 flex-1">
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
                        ) : (
                          renderPreviewCells(unit)
                        )}
                      </div>
                    ))}
                  </Fragment>
                ))}
                {showNowLine && now ? (
                  <div
                    className="pointer-events-none absolute top-9 bottom-0 z-20"
                    style={{ left: `calc(${(nowFraction ?? 0) * 100}% - 1px)` }}
                  >
                    <div aria-hidden className="bg-primary/70 h-full w-0.5" />
                    <NowMarker
                      time={now.time}
                      timeZone={timeZone}
                      className="pointer-events-auto absolute -top-2.5 left-1/2 -translate-x-1/2"
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <span className="text-foreground font-medium">Pintasan:</span>
          <span className="flex items-center gap-1.5">
            <Kbd>Klik</Kbd> pilih slot
          </span>
          <span className="flex items-center gap-1.5">
            <KbdGroup>
              <Kbd>Shift</Kbd>
              <span>+</span>
              <Kbd>Klik</Kbd>
            </KbdGroup>
            perpanjang durasi
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>Klik</Kbd> slot terpilih buka booking
          </span>
        </div>
      </TooltipProvider>
    </div>
  );
});
