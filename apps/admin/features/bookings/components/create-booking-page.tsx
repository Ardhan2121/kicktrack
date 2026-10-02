"use client";

import {
  bookingSourceSchema,
  type BookingPrefill,
  type BookingSource,
} from "@repo/contracts/bookings";
import type { Customer, CustomerFormValues } from "@repo/contracts/customers";
import type { FieldsData } from "@repo/contracts/fields";
import type { PricingData } from "@repo/contracts/pricing";
import type { VenueSettings } from "@repo/contracts/venue";
import { CustomerFormSheet } from "@/features/customers/components/customer-form-sheet";
import { getScheduleEntries } from "@/features/schedule/data/schedule";
import { calculateAvailabilityQuote } from "@/features/schedule/lib/availability";
import {
  buildHourlySlots,
  getIsoWeekday,
  todayDateString,
} from "@/features/schedule/lib/schedule";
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
import { useMemo, useState, type FormEvent } from "react";

import {
  BookingSlotGrid,
  type BookingSlotSelection,
} from "./booking-slot-grid";
import { BookingSummary } from "./booking-summary";

interface CreateBookingPageProps {
  initialCustomers: Customer[];
  fields: FieldsData;
  pricing: PricingData;
  venue: VenueSettings;
  prefill: BookingPrefill;
}

const sourceOptions: { value: BookingSource; label: string }[] = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "phone", label: "Telepon" },
  { value: "social-media", label: "Media sosial" },
  { value: "walk-in", label: "Datang langsung" },
  { value: "other", label: "Lainnya" },
];

const sessionOptions = Array.from({ length: 12 }, (_, index) => index + 1);

export function CreateBookingPage({
  initialCustomers,
  fields,
  pricing,
  venue,
  prefill,
}: CreateBookingPageProps) {
  const router = useRouter();
  const initialDate = prefill.date ?? todayDateString();
  const initialSelection =
    prefill.fieldTypeId && prefill.fieldUnitId && prefill.startTime
      ? {
          fieldTypeId: prefill.fieldTypeId,
          fieldUnitId: prefill.fieldUnitId,
          startTime: prefill.startTime,
        }
      : undefined;

  const [customers, setCustomers] = useState(initialCustomers);
  const [customerId, setCustomerId] = useState("");
  const [source, setSource] = useState<BookingSource>("whatsapp");
  const [date, setDate] = useState(initialDate);
  const [sessionCount, setSessionCount] = useState(prefill.sessionCount ?? 1);
  const [selection, setSelection] = useState<BookingSlotSelection | undefined>(
    initialSelection,
  );
  const [initialPayment, setInitialPayment] = useState(0);
  const [customerFormOpen, setCustomerFormOpen] = useState(false);

  const activeCustomers = customers.filter((customer) => customer.isActive);
  const operatingHour = venue.operatingHours.find(
    (hour) => hour.day === getIsoWeekday(date),
  );
  const slots =
    operatingHour?.isOpen === true
      ? buildHourlySlots(operatingHour.openTime, operatingHour.closeTime)
      : [];
  const entries = useMemo(() => getScheduleEntries(date), [date]);

  const quote = useMemo(() => {
    if (!selection) return null;

    return calculateAvailabilityQuote(
      {
        ...selection,
        date,
        sessionCount,
      },
      {
        units: fields.units,
        entries,
        pricing,
        venue,
      },
    );
  }, [date, entries, fields.units, pricing, selection, sessionCount, venue]);

  const selectedFieldType = selection
    ? fields.types.find((fieldType) => fieldType.id === selection.fieldTypeId)
    : undefined;
  const canSubmit = Boolean(
    customerId &&
    quote?.isAvailable &&
    initialPayment >= quote.minimumDownPayment,
  );

  function changeDate(nextDate: string) {
    setDate(nextDate);
    setSelection(undefined);
  }

  function changeSessionCount(value: string) {
    setSessionCount(Number(value));
    setSelection(undefined);
  }

  function addCustomer(values: CustomerFormValues) {
    const customer: Customer = {
      id: `customer-preview-${customers.length + 1}`,
      ...values,
      isActive: true,
      registeredAt: new Date().toISOString(),
      segment: "new",
      statistics: {
        completedBookings: 0,
        netPayments: 0,
        lastCompletedAt: null,
        noShows: 0,
      },
      preferences: {
        fieldType: "Belum tersedia",
        fieldUnit: "Belum tersedia",
        day: "Belum tersedia",
        time: "Belum tersedia",
      },
      bookings: [],
      transactions: [],
    };

    setCustomers((current) => [customer, ...current]);
    setCustomerId(customer.id);
  }

  function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    router.push("/bookings/BKG-26002");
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
          <Button type="submit" disabled={!canSubmit}>
            <Save data-icon="inline-start" />
            Simpan booking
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

          <BookingSlotGrid
            date={date}
            sessionCount={sessionCount}
            slots={slots}
            fieldTypes={fields.types}
            fieldUnits={fields.units}
            entries={entries}
            pricing={pricing}
            venue={venue}
            selection={selection}
            onSelectionChange={setSelection}
          />
        </CardContent>
      </Card>

      {selection && quote?.isAvailable ? (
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
                          {sourceOptions.map((option) => (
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
                    <Input
                      id="booking-initial-payment"
                      type="number"
                      min={0}
                      step={1000}
                      value={initialPayment}
                      onChange={(event) =>
                        setInitialPayment(Number(event.target.value) || 0)
                      }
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
              date={date}
            />
          </aside>
        </div>
      ) : null}

      {selection ? (
        <div className="flex justify-end">
          <Button type="submit" disabled={!canSubmit}>
            <Save data-icon="inline-start" />
            Simpan booking
          </Button>
        </div>
      ) : null}

      <CustomerFormSheet
        open={customerFormOpen}
        onOpenChange={setCustomerFormOpen}
        onSave={addCustomer}
      />
    </form>
  );
}
