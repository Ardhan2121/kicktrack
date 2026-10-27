import type { Customer } from "@repo/contracts/customers";
import { weekdayLabels } from "@repo/contracts/weekdays";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Field, FieldDescription, FieldTitle } from "@repo/ui/components/field";
import { Separator } from "@repo/ui/components/separator";

import { toLocalPhone } from "../../lib/detail-derive";

function ProfileItem({ label, value }: { label: string; value: string }) {
  return (
    <Field>
      <FieldDescription className="text-xs font-medium tracking-wide uppercase">
        {label}
      </FieldDescription>
      <FieldTitle>{value}</FieldTitle>
    </Field>
  );
}

export function ProfileCards({ customer }: { customer: Customer }) {
  const day = customer.preferences.day;
  return (
    <section className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Kontak operasional</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <ProfileItem label="Telepon (lokal)" value={toLocalPhone(customer.phone)} />
          <ProfileItem label="Email" value={customer.email || "Belum diisi"} />
          <ProfileItem label="Nama tim" value={customer.teamName || "Belum diisi"} />
          <ProfileItem label="Status booking" value={customer.isActive ? "Dapat membuat booking" : "Tidak dapat membuat booking"} />
            <Field className="sm:col-span-2">
              <Separator />
              <FieldDescription className="text-xs font-medium tracking-wide uppercase">
                Catatan internal
              </FieldDescription>
              <FieldTitle className="text-sm font-normal">
                {customer.notes || "Belum ada catatan internal."}
              </FieldTitle>
            </Field>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Preferensi bermain</CardTitle>
          <CardDescription>Dihitung dari booking yang telah selesai.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <ProfileItem label="Tipe favorit" value={customer.preferences.fieldType || "Belum tersedia"} />
          <ProfileItem label="Unit favorit" value={customer.preferences.fieldUnit || "Belum tersedia"} />
          <ProfileItem
            label="Hari favorit"
            value={day ? weekdayLabels[day].long : "Belum tersedia"}
          />
          <ProfileItem label="Jam favorit" value={customer.preferences.time || "Belum tersedia"} />
        </CardContent>
      </Card>
    </section>
  );
}
