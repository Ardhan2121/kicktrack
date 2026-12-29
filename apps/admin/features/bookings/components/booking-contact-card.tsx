"use client";

import type { Booking } from "@repo/contracts/bookings";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Field, FieldDescription, FieldTitle } from "@repo/ui/components/field";
import { Separator } from "@repo/ui/components/separator";
import { ArrowUpRight, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";

import { CustomerAvatar } from "@/features/customers/components/customer-avatar";
import { toLocalPhone, toWaLink } from "@/features/customers/lib/detail-derive";
import { BOOKING_SOURCE_LABELS } from "@/lib/labels";
import { useFormat } from "@/features/venue/hooks/use-venue-datetime";

interface BookingContactCardProps {
  booking: Booking;
}

export function BookingContactCard({ booking }: BookingContactCardProps) {
  const { formatDateTime } = useFormat();
  const { customer } = booking;
  const telUrl = `tel:${customer.phone}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pelanggan</CardTitle>
        <CardDescription>Kontak untuk follow-up langsung.</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm" asChild>
            <Link
              href={`/customers/${customer.id}`}
              aria-label={`Lihat profil ${customer.name}`}
            >
              <ArrowUpRight data-icon="inline-start" />
              Profil
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <CustomerAvatar name={customer.name} className="size-10 shrink-0" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="truncate text-sm font-semibold">{customer.name}</p>
            <p className="text-muted-foreground truncate text-xs">
              {customer.teamName || "Tanpa nama tim"}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <Field>
            <FieldDescription className="text-xs font-medium tracking-wide uppercase">
              Telepon
            </FieldDescription>
            <FieldTitle>
              <a href={telUrl} className="hover:underline">
                {toLocalPhone(customer.phone)}
              </a>
            </FieldTitle>
          </Field>
          <Field>
            <FieldDescription className="text-xs font-medium tracking-wide uppercase">
              Sumber booking
            </FieldDescription>
            <FieldTitle>
              <Badge variant="outline">{BOOKING_SOURCE_LABELS[booking.source]}</Badge>
            </FieldTitle>
          </Field>
        </div>

        <div className="grid gap-2">
          <Button asChild>
            <a
              href={toWaLink(customer.phone)}
              target="_blank"
              rel="noreferrer"
              aria-label={`Buka WhatsApp ${customer.name}`}
            >
              <MessageCircle data-icon="inline-start" />
              Hubungi WhatsApp
            </a>
          </Button>
          <Button variant="secondary" asChild>
            <a href={telUrl} aria-label={`Telepon ${customer.name}`}>
              <Phone data-icon="inline-start" />
              Telepon
            </a>
          </Button>
        </div>

        <Separator />
        <div className="text-muted-foreground flex flex-col gap-0.5 text-xs">
          <span>Dibuat oleh {booking.createdBy}</span>
          <span>{formatDateTime(booking.createdAt)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
