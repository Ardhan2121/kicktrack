"use client";

import type { FieldsData } from "@repo/contracts/fields";
import type { PricingData } from "@repo/contracts/pricing";
import type { ScheduleEntry } from "@repo/contracts/schedule";
import type { VenueSettings } from "@repo/contracts/venue";
import { useCallback, useMemo, useState } from "react";

import { getScheduleEntries } from "../data/schedule";
import {
  buildHourlySlots,
  filterScheduleUnits,
  formatDisplayDate,
  getIsoWeekday,
  todayDateString,
  type ScheduleSlotSelection,
} from "../lib/schedule";
import { AvailabilitySheet } from "./availability-sheet";
import { ScheduleBookingSheet } from "./schedule-booking-sheet";
import { ScheduleTimeline } from "./schedule-timeline";
import { ScheduleToolbar } from "./schedule-toolbar";

interface SchedulePageProps {
  initialFields: FieldsData;
  initialPricing: PricingData;
  venueSettings: VenueSettings;
}

export function SchedulePage({
  initialFields,
  initialPricing,
  venueSettings,
}: SchedulePageProps) {
  const [date, setDate] = useState(todayDateString());
  const [fieldTypeId, setFieldTypeId] = useState("all");
  const [selectedSlot, setSelectedSlot] = useState<ScheduleSlotSelection>();
  const [selectedEntry, setSelectedEntry] = useState<ScheduleEntry>();
  const [availabilityOpen, setAvailabilityOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  const entries = useMemo(() => getScheduleEntries(date), [date]);

  const operatingHour = useMemo(() => {
    const weekday = getIsoWeekday(date);
    return venueSettings.operatingHours.find((hour) => hour.day === weekday);
  }, [date, venueSettings]);

  const slots = useMemo(() => {
    if (!operatingHour || !operatingHour.isOpen) return [];
    return buildHourlySlots(operatingHour.openTime, operatingHour.closeTime);
  }, [operatingHour]);

  const visibleUnits = useMemo(
    () => filterScheduleUnits(initialFields.units, fieldTypeId),
    [initialFields, fieldTypeId],
  );

  const defaultTypeId =
    initialFields.types.find((type) => type.isActive)?.id ?? "all";

  const selectSlot = useCallback((selection: ScheduleSlotSelection) => {
    setSelectedSlot(selection);
    setAvailabilityOpen(true);
  }, []);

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
          : selectedSlot
            ? (initialFields.units.find(
                (unit) => unit.id === selectedSlot.fieldUnitId,
              )?.fieldTypeId ?? defaultTypeId)
            : defaultTypeId,
      date: selectedSlot?.date ?? date,
      startTime: selectedSlot?.startTime ?? slots[0] ?? "08:00",
      sessionCount: 1,
    }),
    [
      date,
      defaultTypeId,
      fieldTypeId,
      initialFields.units,
      selectedSlot,
      slots,
    ],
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
          {formatDisplayDate(date)}
          {operatingHour && operatingHour.isOpen
            ? ` · Operasional ${operatingHour.openTime}-${operatingHour.closeTime}`
            : " · Venue tutup"}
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

      <ScheduleTimeline
        date={date}
        slots={slots}
        fieldTypes={initialFields.types}
        fieldUnits={visibleUnits}
        entries={entries}
        selectedSlot={selectedSlot}
        onSlotSelect={selectSlot}
        onEntrySelect={selectEntry}
      />

      <AvailabilitySheet
        open={availabilityOpen}
        initialSelection={availabilitySelection}
        fields={initialFields}
        pricing={initialPricing}
        venue={venueSettings}
        entries={entries}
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
