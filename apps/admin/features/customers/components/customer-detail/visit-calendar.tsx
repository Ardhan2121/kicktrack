import type { Customer } from "@repo/contracts/customers";
import { formatMonth } from "@/lib/datetime";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { CalendarDays, Check, Clock3, X, Ban } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { dayStatus, daysInMonth, monthRange } from "../../lib/detail-derive";
import {
  useFormat,
  useVenueToday,
} from "@/features/venue/hooks/use-venue-datetime";
import { CustomerBookingBadge } from "../customer-badges";
import { EmptyBlock } from "./detail-fallbacks";

export function CalendarUnitSection({ customer }: { customer: Customer }) {
  const { formatDate } = useFormat();
  const todayStr = useVenueToday();
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const byDate = useMemo(() => {
    const m = new Map<string, typeof customer.bookings>();
    for (const b of customer.bookings) {
      const arr = m.get(b.date) ?? [];
      arr.push(b);
      m.set(b.date, arr);
    }
    return m;
  }, [customer.bookings]);
  const months = useMemo(() => monthRange(12, todayStr), [todayStr]);

  const selected = selectedDay ? (byDate.get(selectedDay) ?? []) : [];

  return (
    <Card aria-label="Kalender kunjungan">
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="flex items-center gap-2">
              <CalendarDays aria-hidden className="size-4" />
              Kalender kunjungan
            </CardTitle>
            <CardDescription>12 bulan terakhir</CardDescription>
          </div>
          <div
            className="flex flex-wrap gap-1.5"
            role="list"
            aria-label="Legenda status"
          >
            <Badge variant="outline" role="listitem">
              <Check aria-hidden className="size-3 text-emerald-600" /> Selesai
            </Badge>
            <Badge variant="destructive" role="listitem">
              <X aria-hidden className="size-3" /> Absen
            </Badge>
            <Badge variant="outline" role="listitem">
              <Ban aria-hidden className="size-3 text-muted-foreground" /> Batal
            </Badge>
            <Badge variant="secondary" role="listitem">
              <Clock3 aria-hidden className="size-3" /> Mendatang
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {customer.bookings.length === 0 ? (
          <EmptyBlock />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {months.map(({ y, m }) => (
              <div key={`${y}-${m}`} className="flex flex-col gap-1.5">
                <CardDescription className="text-xs font-medium">
                  {formatMonth(y, m)} {String(y).slice(2)}
                </CardDescription>
                <div
                  className="grid grid-cols-4 gap-1"
                  role="group"
                  aria-label={`${formatMonth(y, m)} ${y}`}
                >
                  {daysInMonth(y, m).map((d) => {
                    const st = dayStatus(byDate.get(d) ?? [], todayStr);
                    const isFuture = d > todayStr;
                    if (
                      st === "empty" &&
                      isFuture &&
                      d.slice(0, 7) !== todayStr.slice(0, 7)
                    ) {
                      return (
                        <span
                          key={d}
                          className="h-5 rounded-[4px] bg-transparent"
                        />
                      );
                    }
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSelectedDay(d)}
                        aria-pressed={selectedDay === d}
                        aria-label={`${d}: ${st === "empty" ? "tanpa booking" : st === "completed" ? "selesai" : st === "noshow" ? "absen" : st === "cancelled" ? "batal" : "mendatang"}`}
                        title={d}
                        className={`focus-visible:ring-ring flex h-5 items-center justify-center rounded-[4px] border text-[9px] focus-visible:ring-2 focus-visible:outline-none ${
                          st === "completed"
                            ? "border-emerald-600/50 bg-emerald-500/25 text-emerald-800 dark:text-emerald-200"
                            : st === "noshow"
                              ? "border-destructive/60 bg-destructive/15 text-destructive [background-image:repeating-linear-gradient(45deg,transparent,transparent_3px,rgba(0,0,0,0.08)_3px,rgba(0,0,0,0.08)_4px)]"
                              : st === "cancelled"
                                ? "border-border bg-muted/60 text-muted-foreground"
                                : st === "upcoming"
                                  ? "border-foreground/40 bg-background border-dashed"
                                  : "bg-muted/50 text-muted-foreground border-transparent"
                        }`}
                      >
                        {st === "completed" ? (
                          <Check aria-hidden className="size-3" />
                        ) : st === "noshow" ? (
                          <X aria-hidden className="size-3" />
                        ) : st === "cancelled" ? (
                          <Ban aria-hidden className="size-3" />
                        ) : st === "upcoming" ? (
                          <Clock3 aria-hidden className="size-3" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
        {selectedDay ? (
          <Card
            size="sm"
            className="mt-4"
            role="dialog"
            aria-label={`Booking ${selectedDay}`}
          >
            <CardContent className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm">
                  {formatDate(selectedDay)} · {selected.length} booking
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedDay(null)}
                >
                  Tutup
                </Button>
              </div>
              {selected.length === 0 ? (
                <CardDescription>Tidak ada booking hari itu.</CardDescription>
              ) : (
                <ul className="flex flex-col gap-2">
                  {selected.map((b) => (
                    <li
                      key={b.id}
                      className="flex items-center justify-between gap-2 text-sm"
                    >
                      <span>
                        {b.time} · {b.field}
                      </span>
                      <span className="flex items-center gap-2">
                        <CustomerBookingBadge status={b.status} />
                        <Link
                          href={`/bookings/${b.id}`}
                          className="underline underline-offset-2"
                        >
                          Detail
                        </Link>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        ) : null}
      </CardContent>
    </Card>
  );
}
