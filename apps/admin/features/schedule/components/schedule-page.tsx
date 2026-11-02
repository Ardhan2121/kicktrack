"use client";

import type { FieldsData } from "@repo/contracts/fields";
import type { ScheduleEntry } from "@repo/contracts/schedule";
import { Button } from "@repo/ui/components/button";
import { motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  useVenueNow,
  useVenueToday,
} from "@/features/venue/hooks/use-venue-datetime";
import { useVenueSettingsRequired } from "@/features/venue/hooks/use-venue-settings";

import { useSchedule } from "../hooks/use-schedule";
import {
  buildHourlySlots,
  filterScheduleUnits,
  getIsoWeekday,
  isSlotInPast,
  type SlotSelection,
} from "../lib/schedule";
import { AvailabilitySheet } from "./availability-sheet";
import { ScheduleBookingSheet } from "./schedule-booking-sheet";
import { ScheduleToolbar } from "./schedule-toolbar";
import { SlotGrid } from "./slot-grid";
import { SlotGridSkeleton } from "./slot-grid-skeleton";

interface SchedulePageProps {
  initialFields: FieldsData;
}

// Identitas konstan supaya `?? []` tidak menciptakan array baru tiap render
// (stabil untuk memo SlotGrid).
const EMPTY_ENTRIES: ScheduleEntry[] = [];

export function SchedulePage({ initialFields }: SchedulePageProps) {
  const venueSettings = useVenueSettingsRequired();
  const today = useVenueToday();
  const now = useVenueNow();
  // Ref sinkron bareng `now` supaya callback seleksi tidak perlu dep `now`
  // (identitas `now` berganti tiap menit dan memecah memo SlotGrid).
  const nowRef = useRef(now);
  nowRef.current = now;
  const [date, setDate] = useState(today);
  const [fieldTypeId, setFieldTypeId] = useState("all");
  const [selectedSlot, setSelectedSlot] = useState<SlotSelection>();
  const [selectedEntry, setSelectedEntry] = useState<ScheduleEntry>();
  const [availabilityOpen, setAvailabilityOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  const {
    entries: scheduleEntries,
    isLoading: isScheduleLoading,
    isError: isScheduleError,
    retry: retrySchedule,
  } = useSchedule({
    date,
    fieldTypeId: fieldTypeId !== "all" ? fieldTypeId : undefined,
  });
  const entries = scheduleEntries ?? EMPTY_ENTRIES;
  const [loadedDate, setLoadedDate] = useState<string | null>(null);

  const isScheduleReady = !isScheduleLoading && !isScheduleError;
  useEffect(() => {
    if (isScheduleReady) {
      setLoadedDate(date);
    }
  }, [date, isScheduleReady]);

  const isDateLoaded = loadedDate === date;

  const operatingHour = useMemo(() => {
    const weekday = getIsoWeekday(date);
    return venueSettings.operatingHours.find((hour) => hour.day === weekday);
  }, [date, venueSettings]);

  const slots = useMemo(() => {
    if (!operatingHour || !operatingHour.isOpen) return [];
    return buildHourlySlots(operatingHour.openTime, operatingHour.closeTime);
  }, [operatingHour]);

  const firstUpcomingSlot = useMemo(() => {
    if (!now) return slots[0];
    return slots.find((slot) => !isSlotInPast(date, slot, now)) ?? slots[0];
  }, [date, now, slots]);

  const visibleUnits = useMemo(
    () => filterScheduleUnits(initialFields.units, fieldTypeId),
    [initialFields, fieldTypeId],
  );

  const defaultTypeId =
    initialFields.types.find((type) => type.isActive)?.id ?? "all";

  const skeletonGroups = useMemo(
    () =>
      initialFields.types
        .filter((type) => type.isActive)
        .map((type) => ({
          typeId: type.id,
          unitCount: initialFields.units.filter(
            (unit) =>
              unit.fieldTypeId === type.id &&
              (fieldTypeId === "all" ? unit.isActive : unit.fieldTypeId === fieldTypeId && unit.isActive),
          ).length,
        }))
        .filter((group) => group.unitCount > 0),
    [initialFields, fieldTypeId],
  );

  const selectSlot = useCallback((selection: SlotSelection) => {
    const currentNow = nowRef.current;
    if (currentNow && isSlotInPast(date, selection.startTime, currentNow)) {
      return;
    }
    setSelectedSlot(selection);
    setAvailabilityOpen(true);
  }, [date]);

  const selectEntry = useCallback((entry: ScheduleEntry) => {
    setSelectedEntry(entry);
    setBookingOpen(true);
  }, []);

  const openAvailability = useCallback(() => {
    setSelectedSlot(undefined);
    setAvailabilityOpen(true);
  }, []);

  const changeAvailabilityOpen = useCallback((open: boolean) => {
    setAvailabilityOpen(open);
    if (!open) setSelectedSlot(undefined);
  }, []);

  const changeBookingOpen = useCallback((open: boolean) => {
    setBookingOpen(open);
    if (!open) setSelectedEntry(undefined);
  }, []);

  const availabilitySelection = useMemo(
    () => ({
      fieldTypeId:
        fieldTypeId !== "all"
          ? fieldTypeId
          : (selectedSlot?.fieldTypeId ?? defaultTypeId),
      date,
      startTime: selectedSlot?.startTime ?? firstUpcomingSlot ?? "08:00",
      sessionCount: 1,
    }),
    [date, defaultTypeId, fieldTypeId, firstUpcomingSlot, selectedSlot],
  );

  const selectedUnitName = useMemo(
    () =>
      selectedEntry
        ? initialFields.units.find(
            (unit) => unit.id === selectedEntry.fieldUnitId,
          )?.name
        : undefined,
    [initialFields.units, selectedEntry],
  );

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Jadwal Lapangan
        </h1>
          <p className="text-muted-foreground text-sm">
            {operatingHour && operatingHour.isOpen
              ? `Operasional ${operatingHour.openTime}-${operatingHour.closeTime} · klik blok untuk membuka detail booking`
              : "Venue tutup — pilih tanggal lain untuk melihat jadwal"}
          </p>
      </div>

      <ScheduleToolbar
        date={date}
        fieldTypeId={fieldTypeId}
        fieldTypes={initialFields.types}
        onDateChange={setDate}
        onFieldTypeChange={setFieldTypeId}
        onCheckAvailability={openAvailability}
      />

      {isScheduleError ? (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex flex-col gap-2 rounded-xl border border-dashed p-4"
        >
          <p className="text-sm font-medium">Gagal memuat jadwal</p>
          <p className="text-muted-foreground text-sm">
            {(isScheduleError as Error)?.message ??
              "Tidak dapat menghubungi server."}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => {
              void retrySchedule();
            }}
          >
            Coba lagi
          </Button>
        </motion.div>
      ) : isDateLoaded && !isScheduleLoading ? (
        <SlotGrid
          variant="preview"
          date={date}
          slots={slots}
          now={now}
          fieldTypes={initialFields.types}
          fieldUnits={visibleUnits}
          entries={entries}
          selectedSlot={selectedSlot}
          onSlotSelect={selectSlot}
          onEntrySelect={selectEntry}
        />
      ) : (
        <SlotGridSkeleton slots={slots} typeGroups={skeletonGroups} />
      )}

      <AvailabilitySheet
        open={availabilityOpen}
        initialSelection={availabilitySelection}
        fields={initialFields}
        venue={venueSettings}
        onOpenChange={changeAvailabilityOpen}
      />

      <ScheduleBookingSheet
        entry={selectedEntry}
        unitName={selectedUnitName}
        open={bookingOpen}
        onOpenChange={changeBookingOpen}
      />
    </div>
  );
}
