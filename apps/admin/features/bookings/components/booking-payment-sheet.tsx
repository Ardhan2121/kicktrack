"use client";

import { useState } from "react";

import type { Booking } from "@repo/contracts/bookings";
import { PriceInput } from "@/components/price-input";
import { Button } from "@repo/ui/components/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@repo/ui/components/field";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/components/sheet";
import { Save } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface BookingPaymentSheetProps {
  booking: Booking;
  outstanding: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (amount: number) => Promise<void>;
}

export function BookingPaymentSheet({
  booking,
  outstanding,
  open,
  onOpenChange,
  onSave,
}: BookingPaymentSheetProps) {
  const [amount, setAmount] = useState<number | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  function changeOpen(nextOpen: boolean) {
    if (nextOpen) {
      setAmount(outstanding);
      setError(undefined);
    } else {
      setAmount(undefined);
      setError(undefined);
    }
    onOpenChange(nextOpen);
  }

  async function submit() {
    if (amount === undefined || !Number.isInteger(amount) || amount <= 0) {
      setError("Nominal harus lebih dari 0.");
      return;
    }
    if (amount > outstanding) {
      setError(`Maksimal ${formatCurrency(outstanding)}.`);
      return;
    }
    setSaving(true);
    try {
      await onSave(amount);
      changeOpen(false);
    } catch {
      // Error toast sudah ditangani pemanggil via toastApiError.
    } finally {
      setSaving(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={changeOpen}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Catat pelunasan</SheetTitle>
          <SheetDescription>
            Booking {booking.code} · sisa {formatCurrency(outstanding)}.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6">
          <FieldGroup>
            <Field data-invalid={error !== undefined}>
              <FieldLabel htmlFor="booking-payment-amount">
                Nominal pembayaran
              </FieldLabel>
              <PriceInput
                id="booking-payment-amount"
                aria-invalid={error !== undefined}
                value={amount}
                onChange={(value) => {
                  setAmount(value);
                  setError(undefined);
                }}
              />
              <FieldDescription>
                Terisi otomatis sebesar sisa tagihan untuk lunas penuh.
              </FieldDescription>
              <FieldError errors={error ? [{ message: error }] : []} />
            </Field>
          </FieldGroup>
        </div>
        <SheetFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => changeOpen(false)}
          >
            Batal
          </Button>
          <Button disabled={saving} onClick={() => void submit()}>
            <Save data-icon="inline-start" />
            {saving ? "Menyimpan…" : "Simpan"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
