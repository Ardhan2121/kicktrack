"use client";

import type { FieldsData } from "@repo/contracts/fields";
import type { Customer } from "@repo/contracts/customers";
import type { ScheduleEntry } from "@repo/contracts/schedule";
import { Button } from "@repo/ui/components/button";
import { motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { StaggerItem } from "@/components/reveal";
import {
  useVenueNow,
  useVenueToday,
} from "@/features/venue/hooks/use-venue-datetime";
import { useVenueSettingsRequired } from "@/features/venue/hooks/use-venue-settings";

import { useSchedule } from "../hooks/use-schedule";
import {
  buildHourlySlots,
  filterScheduleUnits,
  formatHourLabel,
  getContiguousFreeSessions,
  getIsoWeekday,
  isSlotInPast,
  minutesToTime,
  parseTimeToMinutes,
  type SlotAnchor,
  type SlotSelection,
} from "../lib/schedule";
import { BookingSheet } from "./booking-sheet";
import { ScheduleBookingSheet } from "./schedule-booking-sheet";
import { ScheduleToolbar } from "./schedule-toolbar";
import { SlotGrid } from "./slot-grid";
import { SlotGridSkeleton } from "./slot-grid-skeleton";

interface SchedulePageProps {
  initialFields: FieldsData;
  initialCustomers: Customer[];
  customerIdParam?: string;
}

// Identitas konstan supaya `?? []` tidak menciptakan array baru tiap render
// (stabil untuk memo SlotGrid).
const EMPTY_ENTRIES: ScheduleEntry[] = [];

export function SchedulePage({
  initialFields,
  initialCustomers,
  customerIdParam,
}: SchedulePageProps) {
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
  const [bookingOpen, setBookingOpen] = useState(false);
  const [entrySheetOpen, setEntrySheetOpen] = useState(false);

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

  // Ref seleksi/entries/slots supaya callback seleksi selalu membaca nilai
  // terbaru tanpa perlu bergantung pada state (pola sama dengan nowRef).
  const selectedSlotRef = useRef<SlotSelection | undefined>(undefined);
  selectedSlotRef.current = selectedSlot;
  const entriesRef = useRef(entries);
  entriesRef.current = entries;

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
  const slotsRef = useRef<string[]>([]);
  slotsRef.current = slots;

  const visibleUnits = useMemo(
    () => filterScheduleUnits(initialFields.units, fieldTypeId),
    [initialFields, fieldTypeId],
  );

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

  const selectSlot = useCallback(
    (clicked: SlotAnchor, { shiftKey }: { shiftKey: boolean }) => {
      const currentNow = nowRef.current;
      if (currentNow && isSlotInPast(date, clicked.startTime, currentNow)) {
        return;
      }

      const anchor = selectedSlotRef.current;
      const isSameSlot =
        anchor &&
        anchor.fieldUnitId === clicked.fieldUnitId &&
        anchor.startTime === clicked.startTime;

      if (!shiftKey) {
        // Klik slot yang sudah menjadi anchor → buka sheet booking.
        if (isSameSlot) {
          setBookingOpen(true);
          return;
        }
        setSelectedSlot({ ...clicked, sessionCount: 1 });
        return;
      }

      // Shift + klik di lapangan lain atau tanpa anchor → pindah anchor.
      if (!anchor || anchor.fieldUnitId !== clicked.fieldUnitId) {
        setSelectedSlot({ ...clicked, sessionCount: 1 });
        return;
      }

      // Shift + klik pada rentang: durasi otomatis mengikuti jarak anchor
      // ke slot tujuan, dipotong sebelum booking yang menghalangi.
      const sessionCount = getContiguousFreeSessions({
        entries: entriesRef.current,
        fieldUnitId: clicked.fieldUnitId,
        slots: slotsRef.current,
        fromTime: anchor.startTime,
        toTime: clicked.startTime,
      });
      const startTime =
        anchor.startTime < clicked.startTime ? anchor.startTime : clicked.startTime;
      setSelectedSlot({
        fieldTypeId: clicked.fieldTypeId,
        fieldUnitId: clicked.fieldUnitId,
        startTime,
        sessionCount,
      });
    },
    [date],
  );

  const selectEntry = useCallback((entry: ScheduleEntry) => {
    setSelectedEntry(entry);
    setEntrySheetOpen(true);
  }, []);

  const changeDate = useCallback((nextDate: string) => {
    setDate(nextDate);
    setSelectedSlot(undefined);
  }, []);

  const changeFieldType = useCallback((nextFieldTypeId: string) => {
    setFieldTypeId(nextFieldTypeId);
    setSelectedSlot(undefined);
  }, []);

  const changeBookingOpen = useCallback((open: boolean) => {
    setBookingOpen(open);
  }, []);

  const changeEntrySheetOpen = useCallback((open: boolean) => {
    setEntrySheetOpen(open);
    if (!open) setSelectedEntry(undefined);
  }, []);

  const bookingSummary = useMemo(() => {
    if (!selectedSlot) return undefined;
    const endTime = minutesToTime(
      parseTimeToMinutes(selectedSlot.startTime) +
        selectedSlot.sessionCount * 60,
    );
    return `${formatHourLabel(selectedSlot.startTime)}-${formatHourLabel(endTime)} · ${selectedSlot.sessionCount} sesi`;
  }, [selectedSlot]);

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
      <StaggerItem delay={0.05} className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Jadwal Lapangan
        </h1>
          <p className="text-muted-foreground text-sm">
            {operatingHour && operatingHour.isOpen
              ? "Peta booking dan okupansi lapangan pada tanggal terpilih."
              : "Venue tidak beroperasi pada tanggal ini."}
          </p>
      </StaggerItem>

      <StaggerItem delay={0.17}>
        <ScheduleToolbar
          date={date}
          fieldTypeId={fieldTypeId}
          fieldTypes={initialFields.types}
          onDateChange={changeDate}
          onFieldTypeChange={changeFieldType}
          bookingSummary={bookingSummary}
          onOpenBooking={() => setBookingOpen(true)}
        />
      </StaggerItem>

      <StaggerItem delay={0.29}>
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
          date={date}
          slots={slots}
          now={now}
          timeZone={venueSettings.timezone}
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
      </StaggerItem>

      <BookingSheet
        open={bookingOpen}
        onOpenChange={changeBookingOpen}
        fields={initialFields}
        date={date}
        selection={selectedSlot}
        initialCustomers={initialCustomers}
        initialCustomerId={customerIdParam}
      />

      <ScheduleBookingSheet
        entry={selectedEntry}
        unitName={selectedUnitName}
        open={entrySheetOpen}
        onOpenChange={changeEntrySheetOpen}
      />
    </div>
  );
}
