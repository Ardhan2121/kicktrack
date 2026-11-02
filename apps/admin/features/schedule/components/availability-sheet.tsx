"use client";

import type { AvailabilityResponse } from "@repo/contracts/bookings";
import type { FieldsData, FieldType } from "@repo/contracts/fields";
import type { VenueSettings } from "@repo/contracts/venue";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@repo/ui/components/field";
import { DatePicker } from "@repo/ui/components/date-picker";
import { Input } from "@repo/ui/components/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/components/sheet";
import Link from "next/link";
import { memo, useEffect, useMemo, useState } from "react";

import {
  useVenueNow,
  useVenueToday,
} from "@/features/venue/hooks/use-venue-datetime";

import { useAvailability } from "../hooks/use-availability";
import type { AvailabilityRequest } from "../lib/availability";
import { buildHourlySlots, getIsoWeekday, isSlotInPast } from "../lib/schedule";

interface AvailabilitySheetProps {
  open: boolean;
  initialSelection: AvailabilityRequest;
  fields: FieldsData;
  venue: VenueSettings;
  onOpenChange: (open: boolean) => void;
}

export const AvailabilitySheet = memo(function AvailabilitySheet({
  open,
  initialSelection,
  fields,
  venue,
  onOpenChange,
}: AvailabilitySheetProps) {
  const [fieldTypeId, setFieldTypeId] = useState(initialSelection.fieldTypeId);
  const [date, setDate] = useState(initialSelection.date);
  const [startTime, setStartTime] = useState(initialSelection.startTime);
  const [sessionCount, setSessionCount] = useState(
    initialSelection.sessionCount,
  );
  const today = useVenueToday();
  const now = useVenueNow();

  useEffect(() => {
    if (!open) return;
    setFieldTypeId(initialSelection.fieldTypeId);
    setDate(initialSelection.date);
    setStartTime(initialSelection.startTime);
    setSessionCount(initialSelection.sessionCount);
  }, [open, initialSelection]);

  const activeTypes = useMemo(
    () => fields.types.filter((fieldType) => fieldType.isActive),
    [fields],
  );

  const operatingHour = useMemo(() => {
    if (!date) return undefined;
    const weekday = getIsoWeekday(date);
    return venue.operatingHours.find((hour) => hour.day === weekday);
  }, [date, venue]);

  const slotOptions = useMemo(() => {
    if (!operatingHour || !operatingHour.isOpen) return [];
    return buildHourlySlots(operatingHour.openTime, operatingHour.closeTime);
  }, [operatingHour]);

  const quoteParams =
    fieldTypeId && date && startTime && sessionCount >= 1
      ? { fieldTypeId, date, startTime, sessionCount }
      : null;
  const {
    quote,
    isLoading: isQuoteLoading,
    isError: isQuoteError,
    retry: retryQuote,
  } = useAvailability(quoteParams);

  const availableUnit = quote?.availableUnitIds[0]
    ? fields.units.find((unit) => unit.id === quote.availableUnitIds[0])
    : undefined;
  const otherUnitsCount = Math.max(
    (quote?.availableUnitIds.length ?? 0) - 1,
    0,
  );

  const createBookingHref = `/bookings/new?${new URLSearchParams({
    fieldTypeId,
    ...(availableUnit ? { fieldUnitId: availableUnit.id } : {}),
    date,
    startTime,
    sessionCount: String(sessionCount),
  }).toString()}`;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Cek Ketersediaan &amp; Harga</SheetTitle>
          <SheetDescription>
            Pengecekan tidak membuat booking dan tidak mengunci jadwal.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="availability-type">Tipe lapangan</FieldLabel>
              <Select value={fieldTypeId} onValueChange={setFieldTypeId}>
                <SelectTrigger id="availability-type" className="w-full">
                  <SelectValue placeholder="Pilih tipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {activeTypes.map((fieldType: FieldType) => (
                      <SelectItem key={fieldType.id} value={fieldType.id}>
                        {fieldType.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="availability-date">Tanggal</FieldLabel>
                <DatePicker
                  id="availability-date"
                  min={today}
                  value={date}
                  className="w-full"
                  onChange={(nextDate) => {
                    if (nextDate) setDate(nextDate);
                  }}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="availability-start">Jam mulai</FieldLabel>
                <Select value={startTime} onValueChange={setStartTime}>
                  <SelectTrigger id="availability-start" className="w-full">
                    <SelectValue placeholder="Pilih jam" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {slotOptions.map((slot) => {
                        const isPast = now
                          ? isSlotInPast(date, slot, now)
                          : false;
                        return (
                          <SelectItem key={slot} value={slot} disabled={isPast}>
                            {slot}
                            {isPast ? " (sudah lewat)" : ""}
                          </SelectItem>
                        );
                      })}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="availability-sessions">
                Jumlah sesi
              </FieldLabel>
              <Input
                id="availability-sessions"
                type="number"
                min={1}
                max={12}
                value={sessionCount}
                onChange={(event) =>
                  setSessionCount(Number(event.target.value) || 1)
                }
              />
              <FieldDescription>
                Satu sesi berdurasi satu jam dan dimulai pada jam penuh.
              </FieldDescription>
            </Field>

            {isQuoteLoading ? (
              <div className="rounded-xl border border-dashed p-4">
                <p className="text-muted-foreground text-sm">
                  Memuat ketersediaan…
                </p>
              </div>
            ) : isQuoteError ? (
              <div className="flex flex-col gap-2 rounded-xl border border-dashed p-4">
                <p className="text-sm font-medium">Gagal memuat ketersediaan</p>
                <p className="text-muted-foreground text-sm">
                  {(isQuoteError as Error)?.message ??
                    "Tidak dapat menghubungi server."}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    void retryQuote();
                  }}
                >
                  Coba lagi
                </Button>
              </div>
            ) : quote ? (
              quote.isAvailable && availableUnit ? (
                <div className="flex flex-col gap-3 rounded-xl border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      Unit {availableUnit.name} tersedia
                      {otherUnitsCount > 0
                        ? ` · +${otherUnitsCount} unit lain`
                        : ""}
                    </p>
                    <Badge>Tersedia</Badge>
                  </div>
                  <div className="flex flex-col gap-1">
                    {quote.sessions.map((session) => (
                      <div
                        key={session.startTime}
                        className="flex items-center justify-between text-sm"
                      >
                        <span>
                          {session.startTime}-{session.endTime}
                        </span>
                        <span className="font-medium">
                          {formatCurrency(session.pricePerSession)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between border-t pt-2 text-sm font-semibold">
                    <span>Total</span>
                    <span>{formatCurrency(quote.totalPrice)}</span>
                  </div>
                  <p className="text-muted-foreground text-sm">
                    Minimal DP {quote.minimumDownPaymentPercent}% ·{" "}
                    {formatCurrency(quote.minimumDownPayment)}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2 rounded-xl border border-dashed p-4">
                  <p className="text-sm font-medium">Slot tidak tersedia</p>
                  <p className="text-muted-foreground text-sm">
                    {quote.unavailableReason}
                  </p>
                  {quote.sessions.length > 0 && (
                    <div className="flex flex-col gap-1 pt-1">
                      {quote.sessions.map((session) => (
                        <div
                          key={session.startTime}
                          className="text-muted-foreground flex items-center justify-between text-sm"
                        >
                          <span>
                            {session.startTime}-{session.endTime}
                          </span>
                          <span>{formatCurrency(session.pricePerSession)}</span>
                        </div>
                      ))}
                      <div className="flex items-center justify-between border-t pt-2 text-sm font-medium">
                        <span>Total</span>
                        <span>{formatCurrency(quote.totalPrice)}</span>
                      </div>
                    </div>
                  )}
                </div>
              )
            ) : null}
          </FieldGroup>
        </div>
        <div className="flex flex-col gap-2 p-6">
          {quote?.isAvailable && availableUnit ? (
            <Button asChild>
              <Link href={createBookingHref}>Buat Booking</Link>
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Tutup
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
});
