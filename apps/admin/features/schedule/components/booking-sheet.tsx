"use client";

import type { BookingSource } from "@repo/contracts/bookings";
import { bookingSourceSchema } from "@repo/contracts/bookings";
import type { Customer, CustomerFormValues } from "@repo/contracts/customers";
import type { FieldsData } from "@repo/contracts/fields";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@repo/ui/components/field";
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
import { Minus, Plus, Save } from "lucide-react";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { PriceInput } from "@/components/price-input";
import { CustomerFormSheet } from "@/features/customers/components/customer-form-sheet";
import { useCustomers } from "@/features/customers/hooks/use-customers";
import { useCustomerMutations } from "@/features/customers/hooks/use-customer-mutations";
import { customerMutationErrorOptions } from "@/features/customers/lib/customer-errors";
import { useCreateBooking } from "@/features/bookings/hooks/use-create-booking";

import { toastApiError } from "@/lib/api/error-toast";
import { BOOKING_SOURCE_OPTIONS } from "@/lib/labels";

import { useAvailability } from "../hooks/use-availability";
import { minutesToTime, parseTimeToMinutes, MAX_SESSION_COUNT, type SlotSelection } from "../lib/schedule";

interface BookingSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fields: FieldsData;
  date: string;
  selection?: SlotSelection;
  initialCustomers: Customer[];
  // Dari query ?customerId= ( pintasan "Buat Booking" di detail pelanggan ).
  initialCustomerId?: string;
}

export const BookingSheet = memo(function BookingSheet({
  open,
  onOpenChange,
  fields,
  date,
  selection,
  initialCustomers,
  initialCustomerId,
}: BookingSheetProps) {
  const [customerId, setCustomerId] = useState("");
  const [source, setSource] = useState<BookingSource>("whatsapp");
  const [sessionCount, setSessionCount] = useState(1);
  const [initialPayment, setInitialPayment] = useState(0);
  const [customerFormOpen, setCustomerFormOpen] = useState(false);
  const { customers: liveCustomers, mutate } = useCustomers(initialCustomers);
  const { saveCustomer: persistCustomer } = useCustomerMutations();
  const customers = liveCustomers ?? initialCustomers;
  const { createBooking, isMutating } = useCreateBooking();

  // Isi payment awal otomatis dengan minimal DP, sekali per kombinasi slot.
  const lastAutofillKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const exists =
      initialCustomerId &&
      customers.some(
        (customer) => customer.id === initialCustomerId && customer.isActive,
      );
    setCustomerId(exists ? initialCustomerId : "");
    setSource("whatsapp");
    setSessionCount(selection?.sessionCount ?? 1);
    setInitialPayment(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, selection, initialCustomerId]);

  const activeCustomers = useMemo(
    () => customers.filter((customer) => customer.isActive),
    [customers],
  );

  const quoteParams =
    selection && sessionCount >= 1
      ? {
          fieldTypeId: selection.fieldTypeId,
          date,
          startTime: selection.startTime,
          sessionCount,
        }
      : null;
  const { quote, isLoading: isQuoteLoading } = useAvailability(quoteParams);

  useEffect(() => {
    if (!open || !quote?.isAvailable || quote.minimumDownPayment <= 0) return;
    const key = `${date}-${selection?.fieldUnitId}-${selection?.startTime}-${sessionCount}`;
    if (lastAutofillKeyRef.current === key || initialPayment > 0) return;
    lastAutofillKeyRef.current = key;
    setInitialPayment(quote.minimumDownPayment);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, quote, sessionCount]);

  const selectedFieldType = selection
    ? fields.types.find((fieldType) => fieldType.id === selection.fieldTypeId)
    : undefined;
  const selectedUnitName = selection
    ? fields.units.find((unit) => unit.id === selection.fieldUnitId)?.name
    : undefined;
  const endTime = selection
    ? minutesToTime(
        parseTimeToMinutes(selection.startTime) + sessionCount * 60,
      )
    : undefined;

  const canSubmit = Boolean(
    selection &&
      customerId &&
      quote?.isAvailable &&
      quote.availableUnitIds.includes(selection.fieldUnitId) &&
      initialPayment >= quote.minimumDownPayment &&
      initialPayment <= quote.totalPrice &&
      !isMutating,
  );

  function changeSessionCount(delta: number) {
    setSessionCount((current) =>
      Math.min(Math.max(current + delta, 1), MAX_SESSION_COUNT),
    );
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

  async function submitBooking() {
    if (!selection || !quote || !canSubmit) return;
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
      toast.success(`Booking ${booking.code} tersimpan.`, {
        action: {
          label: "Lihat detail",
          onClick: () => {
            window.location.href = `/bookings/${booking.id}`;
          },
        },
      });
      onOpenChange(false);
    } catch (error) {
      toastApiError(error, {
        // Pesan DP dinamis dari server ( ada nominal ), tampilkan apa adanya.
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
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Booking Baru</SheetTitle>
          <SheetDescription>
            {selection && endTime
              ? `${selectedUnitName ?? "Lapangan"} · ${selectedFieldType?.name ?? ""} · ${selection.startTime}-${endTime} (${sessionCount} sesi)`
              : "Pilih slot kosong pada jadwal untuk mulai booking."}
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6">
          {selection ? (
            <FieldGroup>
              <Field>
                <FieldLabel>Durasi bermain</FieldLabel>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Kurangi durasi"
                    disabled={sessionCount <= 1}
                    onClick={() => changeSessionCount(-1)}
                  >
                    <Minus />
                  </Button>
                  <span className="text-sm font-medium">
                    {sessionCount} sesi · {sessionCount} jam
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Tambah durasi"
                    disabled={sessionCount >= MAX_SESSION_COUNT}
                    onClick={() => changeSessionCount(1)}
                  >
                    <Plus />
                  </Button>
                </div>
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
              ) : quote ? (
                quote.isAvailable ? (
                  <div className="flex flex-col gap-3 rounded-xl border p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">
                        {selectedUnitName
                          ? `Lapangan ${selectedUnitName} tersedia`
                          : "Slot tersedia"}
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
                  </div>
                )
              ) : null}

              <Field>
                <FieldLabel htmlFor="booking-customer">Pelanggan</FieldLabel>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Select value={customerId} onValueChange={setCustomerId}>
                    <SelectTrigger id="booking-customer" className="w-full">
                      <SelectValue placeholder="Pilih pelanggan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {activeCustomers.map((customer) => (
                          <SelectItem key={customer.id} value={customer.id}>
                            {customer.name} · {customer.teamName || customer.phone}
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
                <FieldLabel htmlFor="booking-source">Sumber booking</FieldLabel>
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
          ) : (
            <p className="text-muted-foreground text-sm">
              Tutup sheet ini, lalu klik slot kosong pada grid jadwal.
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2 p-6">
          <Button
            type="button"
            disabled={!canSubmit || isMutating}
            onClick={() => {
              void submitBooking();
            }}
          >
            <Save data-icon="inline-start" />
            {isMutating ? "Menyimpan…" : "Simpan booking"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Batal
          </Button>
        </div>

        <CustomerFormSheet
          open={customerFormOpen}
          onOpenChange={setCustomerFormOpen}
          onSave={addCustomer}
          onUseExisting={selectExistingCustomer}
        />
      </SheetContent>
    </Sheet>
  );
});
