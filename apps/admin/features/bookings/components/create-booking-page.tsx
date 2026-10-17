"use client";

import {
  bookingSourceSchema,
  type BookingPrefill,
  type BookingSource,
} from "@repo/contracts/bookings";
import type { Customer, CustomerFormValues } from "@repo/contracts/customers";
import type { FieldsData } from "@repo/contracts/fields";
import { CustomerFormSheet } from "@/features/customers/components/customer-form-sheet";
import { useCustomers } from "@/features/customers/hooks/use-customers";
import { useCustomerMutations } from "@/features/customers/hooks/use-customer-mutations";
import { customerMutationErrorOptions } from "@/features/customers/lib/customer-errors";
import { SlotGrid } from "@/features/schedule/components/slot-grid";
import { useAvailability } from "@/features/schedule/hooks/use-availability";
import { useSchedule } from "@/features/schedule/hooks/use-schedule";
import {
  buildHourlySlots,
  getIsoWeekday,
  type SlotSelection,
} from "@/features/schedule/lib/schedule";
import {
  useVenueNow,
  useVenueToday,
} from "@/features/venue/hooks/use-venue-datetime";
import { useVenueSettingsRequired } from "@/features/venue/hooks/use-venue-settings";
import { Button } from "@repo/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@repo/ui/components/field";
import { Input } from "@repo/ui/components/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import { ArrowLeft, Plus, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PriceInput } from "@/components/price-input";

import { toastApiError } from "@/lib/api/error-toast";

import { BookingSummary } from "./booking-summary";
import { BOOKING_SOURCE_OPTIONS } from "../constants/booking-labels";
import { useCreateBooking } from "../hooks/use-create-booking";

interface CreateBookingPageProps {
  initialCustomers: Customer[];
  fields: FieldsData;
  prefill: BookingPrefill;
}

const sessionOptions = Array.from({ length: 12 }, (_, index) => index + 1);

export function CreateBookingPage({
  initialCustomers,
  fields,
  prefill,
}: CreateBookingPageProps) {
  const venue = useVenueSettingsRequired();
  const today = useVenueToday();
  const now = useVenueNow();
  const initialDate = prefill.date ?? today;
  const initialSelection =
    prefill.fieldTypeId && prefill.fieldUnitId && prefill.startTime
      ? {
          fieldTypeId: prefill.fieldTypeId,
          fieldUnitId: prefill.fieldUnitId,
          startTime: prefill.startTime,
        }
      : undefined;

  const { customers: liveCustomers, mutate } = useCustomers(initialCustomers);
  const { saveCustomer: persistCustomer } = useCustomerMutations();
  const customers = liveCustomers ?? initialCustomers;
  const [customerId, setCustomerId] = useState("");
  const [source, setSource] = useState<BookingSource>("whatsapp");
  const [date, setDate] = useState(initialDate);
  const [sessionCount, setSessionCount] = useState(prefill.sessionCount ?? 1);
  const [selection, setSelection] = useState<SlotSelection | undefined>(
    initialSelection,
  );
  const [initialPayment, setInitialPayment] = useState(0);
  const [customerFormOpen, setCustomerFormOpen] = useState(false);
  const { createBooking, isMutating } = useCreateBooking();
  const router = useRouter();

  const activeCustomers = customers.filter((customer) => customer.isActive);
  const operatingHour = venue.operatingHours.find(
    (hour) => hour.day === getIsoWeekday(date),
  );
  const slots =
    operatingHour?.isOpen === true
      ? buildHourlySlots(operatingHour.openTime, operatingHour.closeTime)
      : [];
  const {
    entries: scheduleEntries,
    isLoading: isScheduleLoading,
    isError: isScheduleError,
    retry: retrySchedule,
  } = useSchedule({ date });
  const entries = scheduleEntries ?? [];

  const { quote, isLoading: isQuoteLoading } = useAvailability(
    selection
      ? {
          fieldTypeId: selection.fieldTypeId,
          date,
          startTime: selection.startTime,
          sessionCount,
        }
      : null,
  );

  const selectedFieldType = selection
    ? fields.types.find((fieldType) => fieldType.id === selection.fieldTypeId)
    : undefined;
  const selectedUnitName = selection
    ? fields.units.find((unit) => unit.id === selection.fieldUnitId)?.name
    : undefined;
  const canSubmit = Boolean(
    customerId &&
    selection &&
    quote?.isAvailable &&
    quote.availableUnitIds.includes(selection.fieldUnitId) &&
    initialPayment >= quote.minimumDownPayment &&
    initialPayment <= quote.totalPrice &&
    !isMutating,
  );

  function changeDate(nextDate: string) {
    setDate(nextDate);
    setSelection(undefined);
  }

  function changeSessionCount(value: string) {
    setSessionCount(Number(value));
    setSelection(undefined);
  }

  async function addCustomer(values: CustomerFormValues) {
    try {
      const created = await persistCustomer(undefined, values);
      setCustomerId(created.id);
      toast.success("Pelanggan ditambahkan.");
    } catch (error) {
      toastApiError(error, customerMutationErrorOptions(mutate));
      throw error;
    }
  }

  function selectExistingCustomer(existing: { id: string; name: string }) {
    const found = customers.find((customer) => customer.id === existing.id);
    if (found && !found.isActive) {
      toast.error(
        "Pelanggan ini nonaktif. Aktifkan dulu di halaman Pelanggan.",
      );
      return false;
    }
    setCustomerId(existing.id);
    return true;
  }

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || !selection || !quote) return;
    try {
      const booking = await createBooking({
        customerId,
        source,
        fieldTypeId: selection.fieldTypeId,
        fieldUnitId: selection.fieldUnitId,
        date,
        startTime: selection.startTime,
        sessionCount,
        paymentAmount: initialPayment,
      });
      toast.success(`Booking ${booking.code} tersimpan.`);
      router.push(`/schedule?date=${date}`);
    } catch (error) {
      toastApiError(error, {
        // Pesan DP dinamis dari server (ada nominal), tampilkan apa adanya.
        useServerMessage: [
          "INSUFFICIENT_DOWN_PAYMENT",
          "PAYMENT_EXCEEDS_TOTAL",
          "SLOT_UNAVAILABLE",
        ],
        fallbackMessage: "Gagal menyimpan booking. Silakan coba lagi.",
      });
    }
  }

  return (
    <form
      className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6"
      noValidate
      onSubmit={submitBooking}
    >
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <Button variant="ghost" size="sm" asChild className="w-fit">
            <Link href="/schedule">
              <ArrowLeft data-icon="inline-start" />
              Kembali ke jadwal
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Pilih Jadwal
            </h1>
            <p className="text-muted-foreground text-sm">
              Pilih durasi, lalu klik slot kosong pada lapangan yang diinginkan.
            </p>
          </div>
        </div>
        {selection ? (
          <Button type="submit" disabled={!canSubmit || isMutating}>
            <Save data-icon="inline-start" />
            {isMutating ? "Menyimpan…" : "Simpan booking"}
          </Button>
        ) : null}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Jadwal lapangan</CardTitle>
          <CardDescription>
            Seluruh lapangan aktif dikelompokkan berdasarkan tipenya.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="booking-date">Tanggal bermain</FieldLabel>
                <Input
                  id="booking-date"
                  type="date"
                  min={today}
                  value={date}
                  onChange={(event) => {
                    if (event.target.value) changeDate(event.target.value);
                  }}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="booking-session-count">
                  Durasi bermain
                </FieldLabel>
                <Select
                  value={String(sessionCount)}
                  onValueChange={changeSessionCount}
                >
                  <SelectTrigger id="booking-session-count" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {sessionOptions.map((count) => (
                        <SelectItem key={count} value={String(count)}>
                          {count} sesi · {count} jam
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </FieldGroup>

          <SlotGrid
            variant="select"
            date={date}
            sessionCount={sessionCount}
            slots={slots}
            now={now}
            fieldTypes={fields.types}
            fieldUnits={fields.units}
            entries={entries}
            selection={selection}
            onSelectionChange={setSelection}
          />
          {isScheduleLoading ? (
            <p className="text-muted-foreground text-sm">Memuat slot…</p>
          ) : null}
          {isScheduleError ? (
            <div className="flex flex-col gap-2 rounded-xl border border-dashed p-4">
              <p className="text-sm font-medium">Gagal memuat slot</p>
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
            </div>
          ) : null}
        </CardContent>
      </Card>

      {selection && (quote || isQuoteLoading) ? (
        <div className="grid items-start gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Data pelanggan</CardTitle>
                <CardDescription>
                  Lengkapi pelanggan setelah jadwal dipilih.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="booking-customer">
                      Pelanggan
                    </FieldLabel>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Select value={customerId} onValueChange={setCustomerId}>
                        <SelectTrigger id="booking-customer" className="w-full">
                          <SelectValue placeholder="Pilih pelanggan" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {activeCustomers.map((customer) => (
                              <SelectItem key={customer.id} value={customer.id}>
                                {customer.name} ·{" "}
                                {customer.teamName || customer.phone}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setCustomerFormOpen(true)}
                      >
                        <Plus data-icon="inline-start" />
                        Pelanggan baru
                      </Button>
                    </div>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="booking-source">
                      Sumber booking
                    </FieldLabel>
                    <Select
                      value={source}
                      onValueChange={(value) =>
                        setSource(bookingSourceSchema.parse(value))
                      }
                    >
                      <SelectTrigger id="booking-source" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {BOOKING_SOURCE_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment awal</CardTitle>
                <CardDescription>
                  Masukkan nominal yang sudah diterima dari pelanggan.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="booking-initial-payment">
                      Nominal Payment
                    </FieldLabel>
                    <PriceInput
                      id="booking-initial-payment"
                      value={initialPayment}
                      onChange={(value) => setInitialPayment(value ?? 0)}
                    />
                    <FieldDescription>
                      Minimal DP mengikuti total harga slot yang dipilih.
                    </FieldDescription>
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>
          </div>

          <aside className="lg:sticky lg:top-6">
            <BookingSummary
              quote={quote}
              initialPayment={initialPayment}
              fieldTypeName={selectedFieldType?.name}
              unitName={selectedUnitName}
              date={date}
            />
          </aside>
        </div>
      ) : null}

      {selection ? (
        <div className="flex justify-end">
          <Button type="submit" disabled={!canSubmit || isMutating}>
            <Save data-icon="inline-start" />
            {isMutating ? "Menyimpan…" : "Simpan booking"}
          </Button>
        </div>
      ) : null}

      <CustomerFormSheet
        open={customerFormOpen}
        onOpenChange={setCustomerFormOpen}
        onSave={addCustomer}
        onUseExisting={selectExistingCustomer}
      />
    </form>
  );
}
