"use client";

import type { FieldType } from "@repo/contracts/fields";
import type {
  PricingSlot,
  UpsertPricingSlotsInput,
} from "@repo/contracts/pricing";
import type { VenueOperatingHour } from "@repo/contracts/venue";
import type { Weekday } from "@repo/contracts/weekdays";
import { weekdayLabels, weekdays } from "@repo/contracts/weekdays";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@repo/ui/components/alert-dialog";
import { Button } from "@repo/ui/components/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/components/sheet";
import { Progress } from "@repo/ui/components/progress";
import { cn } from "cn";
import { Loader2, PencilLine, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";


import { PriceInput } from "@/components/price-input";
import { formatHourLabel } from "@/features/schedule/lib/schedule";
import { useVenueSettingsRequired } from "@/features/venue/hooks/use-venue-settings";

import type { PricingCell } from "../lib/pricing";
import {
  buildPricingGrid,
  cellKey,
  formatPriceCompact,
  parseCellKey,
  unionHourColumns,
} from "../lib/pricing";

interface PriceHeatmapProps {
  fieldTypes: FieldType[];
  slots: PricingSlot[];
  onSave: (
    fieldTypeId: string,
    input: UpsertPricingSlotsInput,
  ) => Promise<boolean>;
  isMutating: boolean;
}

type DraftMap = Record<string, Record<string, number>>;

export function PriceHeatmap({
  fieldTypes,
  slots,
  onSave,
  isMutating,
}: PriceHeatmapProps) {
  const venueSettings = useVenueSettingsRequired();
  const operatingHours = venueSettings.operatingHours;
  const [activeTypeId, setActiveTypeId] = useState(fieldTypes[0]?.id ?? "");
  const [drafts, setDrafts] = useState<DraftMap>({});
  const [editingKey, setEditingKey] = useState<string>();
  const [selectionKeys, setSelectionKeys] = useState<string[]>([]);
  const [batchPrice, setBatchPrice] = useState<number>();
  const [fillOpen, setFillOpen] = useState(false);
  const [fillPrice, setFillPrice] = useState<number>();
  const [pendingTypeId, setPendingTypeId] = useState<string>();
  const [focusedKey, setFocusedKey] = useState<string>();
  const [isShiftHeld, setIsShiftHeld] = useState(false);
  const [anchorKey, setAnchorKey] = useState<string>();
  const [hoverKey, setHoverKey] = useState<string>();
  const reduceMotion = useReducedMotion();

  const columns = useMemo(
    () => unionHourColumns(operatingHours),
    [operatingHours],
  );

  const activeType = fieldTypes.find((type) => type.id === activeTypeId);
  const typeSlots = useMemo(
    () => slots.filter((slot) => slot.fieldTypeId === activeTypeId),
    [slots, activeTypeId],
  );
  const grid = useMemo(
    () => buildPricingGrid(operatingHours, typeSlots),
    [operatingHours, typeSlots],
  );
  const typeDraft = drafts[activeTypeId] ?? {};
  const editingCell =
    editingKey !== undefined ? grid.cells.get(editingKey) : undefined;

  const dirtyCount = useMemo(
    () =>
      Object.values(drafts).reduce(
        (total, type) => total + Object.keys(type).length,
        0,
      ),
    [drafts],
  );
  const typeDirtyCount = Object.keys(typeDraft).length;

  const enabledKeys = useMemo(
    () =>
      [...grid.cells.values()]
        .filter((cell) => cell.enabled)
        .map((cell) => cellKey(cell.day, cell.startTime)),
    [grid],
  );
  const firstEnabledKey = enabledKeys[0];

  const valueByKey = useCallback(
    (key: string) => typeDraft[key] ?? grid.cells.get(key)?.price,
    [typeDraft, grid],
  );

  const { filledCount, minPrice, maxPrice } = useMemo(() => {
    let filled = 0;
    let min = Number.POSITIVE_INFINITY;
    let max = 0;
    for (const key of enabledKeys) {
      const value = valueByKey(key);
      if (value === undefined) continue;
      filled += 1;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
    return { filledCount: filled, minPrice: min, maxPrice: max };
  }, [enabledKeys, valueByKey]);
  const totalEnabled = enabledKeys.length;
  const missingCount = totalEnabled - filledCount;

  const cellIntensity = useCallback(
    (key: string) => {
      const value = valueByKey(key);
      if (value === undefined || maxPrice === 0) return undefined;
      const span = Math.max(maxPrice - minPrice, 1);
      return (value - minPrice) / span;
    },
    [valueByKey, minPrice, maxPrice],
  );

  const applyDraft = useCallback(
    (keys: string[], price: number) => {
      setDrafts((prev) => {
        const type = { ...prev[activeTypeId] };
        for (const key of keys) type[key] = price;
        return { ...prev, [activeTypeId]: type };
      });
    },
    [activeTypeId],
  );

  const rangeKeys = useCallback(
    (anchorKey: string, tailKey: string) => {
      const anchor = parseCellKey(anchorKey);
      const tail = parseCellKey(tailKey);
      const dayStart = Math.min(anchor.day, tail.day);
      const dayEnd = Math.max(anchor.day, tail.day);
      const firstHour =
        anchor.startTime < tail.startTime ? anchor.startTime : tail.startTime;
      const lastHour =
        anchor.startTime < tail.startTime ? tail.startTime : anchor.startTime;
      const startIdx = columns.indexOf(firstHour);
      const endIdx = columns.indexOf(lastHour);
      const keys: string[] = [];
      for (let day = dayStart; day <= dayEnd; day += 1) {
        for (let idx = Math.max(startIdx, 0); idx <= endIdx; idx += 1) {
          const startTime = columns[idx];
          if (!startTime) continue;
          const weekday = day as Weekday;
          const cell = grid.cells.get(cellKey(weekday, startTime));
          if (cell?.enabled) keys.push(cellKey(weekday, startTime));
        }
      }
      return keys;
    },
    [columns, grid],
  );

  const previewAnchor = anchorKey ?? hoverKey;
  const previewKeys = useMemo(() => {
    if (!isShiftHeld || !previewAnchor || !hoverKey) return [];
    return rangeKeys(previewAnchor, hoverKey);
  }, [isShiftHeld, previewAnchor, hoverKey, rangeKeys]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Shift") setIsShiftHeld(true);
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setIsShiftHeld(false);
        setAnchorKey(undefined);
        setHoverKey(undefined);
        setSelectionKeys([]);
        setBatchPrice(undefined);
      }
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Shift") {
        setIsShiftHeld(false);
        setAnchorKey(undefined);
        setHoverKey(undefined);
      }
    };
    const handleBlur = () => {
      setIsShiftHeld(false);
      setAnchorKey(undefined);
      setHoverKey(undefined);
    };
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("keyup", handleKeyUp, true);
    window.addEventListener("blur", handleBlur, true);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("keyup", handleKeyUp, true);
      window.removeEventListener("blur", handleBlur, true);
    };
  }, []);

  useEffect(() => {
    if (dirtyCount === 0) return;
    const beforeunload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", beforeunload);
    return () => window.removeEventListener("beforeunload", beforeunload);
  }, [dirtyCount]);

  useEffect(() => {
    setSelectionKeys([]);
    setEditingKey(undefined);
  }, [activeTypeId]);

  const handleCellPointerDown = (key: string, event: React.PointerEvent) => {
    const cell = grid.cells.get(key);
    if (!cell?.enabled) return;
    if (event.shiftKey || isShiftHeld) {
      event.preventDefault();
      setEditingKey(undefined);
      if (!anchorKey) {
        setAnchorKey(key);
        setSelectionKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
        setHoverKey(key);
        return;
      }
      const range = rangeKeys(anchorKey, key);
      setSelectionKeys((prev) => {
        const next = new Set(prev);
        range.forEach((item) => next.add(item));
        return [...next];
      });
      setAnchorKey(key);
      setHoverKey(key);
      return;
    }
    setAnchorKey(undefined);
    setHoverKey(undefined);
    setSelectionKeys([]);
    setEditingKey(key);
  };

  const handleCellPointerEnter = (key: string) => {
    const cell = grid.cells.get(key);
    if (!cell?.enabled || !isShiftHeld) return;
    if (!anchorKey) setHoverKey(key);
    else setHoverKey(key);
  };

  const applyBatch = () => {
    if (batchPrice === undefined) return;
    applyDraft(selectionKeys, batchPrice);
    setSelectionKeys([]);
    setBatchPrice(undefined);
  };

  const fillEmpty = () => {
    if (fillPrice === undefined || missingCount === 0) return;
    const emptyKeys = enabledKeys.filter(
      (key) => valueByKey(key) === undefined,
    );
    applyDraft(emptyKeys, fillPrice);
    setFillOpen(false);
    setFillPrice(undefined);
  };

  const rowKeys = useMemo(
    () =>
      weekdays.map((day) => ({
        day,
        keys: columns.map((startTime) => cellKey(day, startTime)),
      })),
    [columns],
  );

  const focusNeighbour = useCallback(
    (currentKey: string, direction: "up" | "down" | "left" | "right") => {
      const { day, startTime } = parseCellKey(currentKey);
      const idx = columns.indexOf(startTime);
      const deltas: Record<string, [number, number]> = {
        up: [-1, 0],
        down: [1, 0],
        left: [0, -1],
        right: [0, 1],
      };
      const [dayDelta, idxDelta] = deltas[direction] ?? [0, 0];
      const nextDay = day + dayDelta;
      const nextIdx = idx + idxDelta;
      if (nextIdx < 0 || nextIdx >= columns.length || nextDay < 1 || nextDay > 7)
        return;
      const nextStartTime = columns[nextIdx];
      if (!nextStartTime) return;
      const nextKey = cellKey(
        ((nextDay >= 1 && nextDay <= 7 ? nextDay : day) || 1) as Weekday,
        nextStartTime,
      );
      if (!grid.cells.get(nextKey)?.enabled) return;
      setFocusedKey(nextKey);
      document
        .querySelector<HTMLElement>(`[data-cell-key="${nextKey}"]`)
        ?.focus();
    },
    [columns, grid],
  );

  const handleCellKeyDown = (
    key: string,
    event: React.KeyboardEvent<HTMLElement>,
  ) => {
    const direction =
      event.key === "ArrowUp"
        ? ("up" as const)
        : event.key === "ArrowDown"
          ? ("down" as const)
          : event.key === "ArrowLeft"
            ? ("left" as const)
            : event.key === "ArrowRight"
              ? ("right" as const)
              : undefined;
    if (direction) {
      event.preventDefault();
      focusNeighbour(key, direction);
      return;
    }
    if ((event.key === "Enter" || event.key === " ") && !event.shiftKey) {
      event.preventDefault();
      if (!grid.cells.get(key)?.enabled) return;
      setSelectionKeys([]);
      setEditingKey(key);
    }
  };

  async function handleSave() {
    const entries = Object.entries(typeDraft);
    if (entries.length === 0 || !activeType) return;
    const payload: UpsertPricingSlotsInput = {
      slots: entries.map(([key, price]) => {
        const { day, startTime } = parseCellKey(key);
        return { day, startTime, pricePerSession: price };
      }),
    };
    const success = await onSave(activeTypeId, payload);
    if (success) {
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[activeTypeId];
        return next;
      });
    }
  }

  function handleDiscard() {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[activeTypeId];
      return next;
    });
  }

  function requestTabChange(nextTypeId: string) {
    if (typeDirtyCount > 0) {
      setPendingTypeId(nextTypeId);
      return;
    }
    setActiveTypeId(nextTypeId);
  }

  function confirmTabChange() {
    const discardedTypeId = activeTypeId;
    if (pendingTypeId !== undefined) setActiveTypeId(pendingTypeId);
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[discardedTypeId];
      return next;
    });
    setPendingTypeId(undefined);
  }

  if (columns.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        Venue belum memiliki jam operasional. Atur terlebih dahulu pada
        pengaturan venue.
      </p>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-56 flex-col gap-1">
            <span className="text-sm">
              <span className="text-muted-foreground">
                {filledCount} dari {totalEnabled} jam terisi
                {dirtyCount > 0
                  ? ` — ${dirtyCount} perubahan belum disimpan`
                  : ""}
              </span>
            </span>
            <Progress
              value={Math.round((filledCount / totalEnabled) * 100)}
              aria-label="Kelengkapan grid tarif"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFillOpen((open) => !open)}
            >
              <PencilLine data-icon="inline-start" />
              Lengkapi jam kosong
              {missingCount > 0 ? ` (${missingCount})` : ""}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDiscard}
              disabled={typeDirtyCount === 0 || isMutating}
            >
              <X data-icon="inline-start" />
              Batalkan perubahan
            </Button>
            <Button
              size="sm"
              onClick={() => {
                void handleSave();
              }}
              disabled={typeDirtyCount === 0 || isMutating}
            >
              {isMutating
                ? (
                    <Loader2
                      className="animate-spin"
                      data-icon="inline-start"
                    />
                  )
                : null}
              Simpan perubahan
            </Button>
          </div>
        </div>

        {fillOpen ? (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-muted/30 p-3">
            <p className="text-sm font-medium">
              Lengkapi {missingCount} jam kosong
            </p>
            <PriceInput
              aria-label="Harga untuk mengisi jam kosong"
              value={fillPrice}
              onChange={setFillPrice}
              className="w-48"
            />
            <Button
              size="sm"
              onClick={fillEmpty}
              disabled={fillPrice === undefined || missingCount === 0}
            >
              Terapkan
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setFillOpen(false);
                setFillPrice(undefined);
              }}
            >
              Tutup
            </Button>
            <p className="text-muted-foreground text-xs">
              Perubahan berlaku setelah disimpan.
            </p>
          </div>
        ) : null}

        <div className="overflow-x-auto rounded-xl border">
          <table
            className="w-full border-collapse"
            role="grid"
            aria-label={`Grid tarif ${activeType?.name ?? ""}`}
          >
            <thead>
              <tr>
                <th
                  scope="col"
                  className="bg-muted/40 sticky left-0 z-10 w-24 min-w-24 border-r px-3 text-left text-xs font-medium text-muted-foreground"
                >
                  Hari
                </th>
                {columns.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="bg-muted/40 px-1 py-2 text-center text-[10px] font-medium whitespace-nowrap text-muted-foreground"
                  >
                    {formatHourLabel(column)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rowKeys.map(({ day, keys }) => {
                const hour = operatingHours.find(
                  (entry) => entry.day === day,
                );
                return (
                  <tr key={day}>
                    <th
                      scope="row"
                      className={cn(
                        "bg-card sticky left-0 z-10 h-11 min-w-24 border-r px-3 text-left text-xs font-medium",
                        hour?.isOpen
                          ? "whitespace-nowrap"
                          : "text-muted-foreground decoration-dashed line-through",
                      )}
                    >
                      {weekdayLabels[day].long}
                    </th>
                    {keys.map((key) => {
                      const cell = grid.cells.get(key);
                      if (!cell) return null;
                      return (
                        <td key={key} className="border p-0.5">
                          {cell.enabled ? (
                            <HeatmapCellButton
                              cell={cell}
                              value={valueByKey(key)}
                              intensity={cellIntensity(key)}
                              isDraft={key in typeDraft}
                              isSelected={selectionKeys.includes(key)}
                              isPreview={previewKeys.includes(key)}
                              tabIndex={focusedKey === key || (focusedKey === undefined && key === firstEnabledKey) ? 0 : -1}
                              onPointerDown={handleCellPointerDown}
                              onPointerEnter={handleCellPointerEnter}
                              onKeyDown={handleCellKeyDown}
                              onFocus={setFocusedKey}
                            />
                          ) : (
                            <div
                              className="flex h-10 w-full min-w-14 items-center justify-center rounded-md bg-muted/40 text-[11px] text-muted-foreground/40"
                              aria-hidden
                            />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="text-muted-foreground text-xs">
          Jam tanpa tarif tidak dapat dijadwalkan.
        </p>

        <AnimatePresence>
          {selectionKeys.length > 0 ? (
            <motion.div
              key="batch-bar"
              initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 16, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="bg-popover sticky bottom-4 z-20 mx-auto flex max-w-fit flex-wrap items-center gap-3 rounded-2xl border p-3 shadow-lg"
            >
              <motion.span
                key={selectionKeys.length}
                initial={reduceMotion ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="text-sm font-medium"
              >
                {selectionKeys.length} jam terpilih
              </motion.span>
              <PriceInput
                aria-label={`Harga untuk ${selectionKeys.length} jam terpilih`}
                value={batchPrice}
                onChange={setBatchPrice}
                className="w-40"
              />
              <Button size="sm" onClick={applyBatch} disabled={batchPrice === undefined}>
                Terapkan
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setSelectionKeys([]);
                  setBatchPrice(undefined);
                  setAnchorKey(undefined);
                  setHoverKey(undefined);
                }}
              >
                Batal
              </Button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {editingCell ? (
        <PriceEditSheet
          key={editingKey}
          cell={editingCell}
          value={valueByKey(editingKey ?? "")}
          open
          onOpenChange={(open) => {
            if (!open) setEditingKey(undefined);
          }}
          onSave={(price) => {
            if (editingKey === undefined) return;
            applyDraft([editingKey], price);
            setEditingKey(undefined);
          }}
        />
      ) : null}

      <AlertDialog
        open={pendingTypeId !== undefined}
        onOpenChange={(open) => {
          if (!open) setPendingTypeId(undefined);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Perubahan belum disimpan</AlertDialogTitle>
            <AlertDialogDescription>
              Terdapat {typeDirtyCount} perubahan tarif yang belum disimpan.
              Ganti tipe lapangan akan membatalkan perubahan tersebut.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Tetap di sini</AlertDialogCancel>
            <AlertDialogAction onClick={confirmTabChange}>
              Lanjut tanpa menyimpan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

interface HeatmapCellButtonProps {
  cell: PricingCell;
  value?: number;
  intensity?: number;
  isDraft: boolean;
  isSelected: boolean;
  isPreview: boolean;
  tabIndex: number;
  onPointerDown: (key: string, event: React.PointerEvent) => void;
  onPointerEnter: (key: string) => void;
  onKeyDown: (key: string, event: React.KeyboardEvent<HTMLElement>) => void;
  onFocus: (key: string) => void;
}

function HeatmapCellButton({
  cell,
  value,
  intensity,
  isDraft,
  isSelected,
  isPreview,
  tabIndex,
  onPointerDown,
  onPointerEnter,
  onKeyDown,
  onFocus,
}: HeatmapCellButtonProps) {
  const key = cellKey(cell.day, cell.startTime);

  const cellStyle =
    value !== undefined && intensity !== undefined
      ? {
          backgroundColor: `color-mix(in oklab, var(--primary) ${Math.round(
            14 + 86 * intensity,
          )}%, transparent)`,
          color: intensity > 0.55 ? "var(--primary-foreground)" : undefined,
        }
      : undefined;

  return (
    <button
      type="button"
      role="gridcell"
      data-cell-key={key}
      tabIndex={tabIndex}
      title={
        value !== undefined
          ? `${weekdayLabels[cell.day].long} ${formatHourLabel(cell.startTime)} — Rp${new Intl.NumberFormat("id-ID").format(value)}`
          : "Harga belum diatur"
      }
       onPointerDown={(event) => onPointerDown(key, event)}
       onPointerEnter={() => onPointerEnter(key)}
       onKeyDown={(event) => onKeyDown(key, event)}
       onFocus={() => onFocus(key)}
       style={cellStyle}
       className={cn(
         "relative flex h-10 w-full min-w-14 cursor-pointer items-center justify-center rounded-md text-[11px] font-medium outline-2 outline-transparent transition-[background-color,outline-color,box-shadow,transform] duration-150 ease-out -outline-offset-2 hover:outline-primary/40 hover:scale-[1.03]",
         value === undefined &&
           "border-destructive/60 bg-destructive/5 border border-dashed text-destructive",
         isSelected && "ring-2 ring-primary ring-offset-1",
         isPreview && !isSelected && "ring-2 ring-primary/40 ring-offset-1 bg-primary/5",
         isDraft && !isSelected && "ring-amber-500 ring-1",
       )}
      aria-invalid={value === undefined}
    >
      {value !== undefined ? formatPriceCompact(value) : null}
      {isDraft ? (
        <span
          aria-hidden
          className="absolute top-1 right-1 size-1.5 rounded-full bg-amber-500 ring-1 ring-white dark:ring-black"
        />
      ) : null}
    </button>
  );
}

interface PriceEditSheetProps {
  cell: PricingCell;
  value?: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (price: number) => void;
}

function PriceEditSheet({
  cell,
  value,
  open,
  onOpenChange,
  onSave,
}: PriceEditSheetProps) {
  const [price, setPrice] = useState<number>();

  useEffect(() => {
    if (open) setPrice(undefined);
  }, [open, cell]);

  const committedPrice = price ?? value;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-sm">
        <SheetHeader>
          <SheetTitle>Ubah tarif</SheetTitle>
          <SheetDescription>
            {weekdayLabels[cell.day].long},
            {formatHourLabel(cell.startTime)}–
            {formatHourLabel(cell.endTime)} — harga untuk satu sesi
            berdurasi satu jam.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 px-6">
          <PriceInput
            aria-label="Harga per sesi"
            autoFocus
            value={committedPrice}
            onChange={setPrice}
            onKeyDown={(event) => {
              if (event.key === "Enter" && price !== undefined) {
                onSave(price);
              }
            }}
          />
        </div>
        <SheetFooter>
          <Button
            disabled={price === undefined}
            onClick={() => {
              if (price !== undefined) onSave(price);
            }}
          >
            Simpan
          </Button>
          <p className="text-muted-foreground text-xs">
            Perubahan berlaku setelah disimpan dan tidak memengaruhi booking
            yang sudah ada.
          </p>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
