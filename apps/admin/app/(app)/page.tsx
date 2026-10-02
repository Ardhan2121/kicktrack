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
import { Progress } from "@repo/ui/components/progress";
import { Separator } from "@repo/ui/components/separator";
import {
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  CalendarCheck2,
  CircleDollarSign,
  Clock3,
  Plus,
  ReceiptText,
  Users,
} from "lucide-react";
import Link from "next/link";

const bookings = [
  {
    time: "08.00-10.00",
    customer: "Garuda Muda",
    detail: "2 sesi · Tipe A",
    field: "A1",
    payment: "Lunas",
    status: "Checked In",
  },
  {
    time: "10.00-11.00",
    customer: "Falcon FC",
    detail: "1 sesi · Tipe B",
    field: "B1",
    payment: "DP 50%",
    status: "Booked",
  },
  {
    time: "13.00-15.00",
    customer: "Satria Selatan",
    detail: "2 sesi · Tipe A",
    field: "A2",
    payment: "Lunas",
    status: "Booked",
  },
  {
    time: "19.00-21.00",
    customer: "Orion United",
    detail: "2 sesi · Tipe A",
    field: "A1",
    payment: "Sisa Rp200rb",
    status: "Booked",
  },
] as const;

const fieldPerformance = [
  { name: "Lapangan A1", detail: "9 sesi terpakai", value: 88 },
  { name: "Lapangan A2", detail: "7 sesi terpakai", value: 72 },
  { name: "Lapangan A3", detail: "6 sesi terpakai", value: 64 },
  { name: "Lapangan B1", detail: "5 sesi terpakai", value: 52 },
] as const;

const customers = [
  { initials: "GM", name: "Garuda Muda", detail: "12 kunjungan", tag: "Loyal" },
  {
    initials: "SS",
    name: "Satria Selatan",
    detail: "6 kunjungan",
    tag: "Loyal",
  },
  { initials: "OF", name: "Orion United", detail: "4 kunjungan", tag: "Aktif" },
  { initials: "FF", name: "Falcon FC", detail: "Booking pertama", tag: "Baru" },
] as const;

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <p className="text-primary text-sm font-medium">
            Jumat, 2 Oktober 2026
          </p>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Ringkasan venue
          </h1>
          <p className="text-muted-foreground text-sm">
            Pantau jadwal, pembayaran, dan aktivitas KickTrack hari ini.
          </p>
        </div>
        <Button asChild>
          <Link href="/bookings/new">
            <Plus data-icon="inline-start" />
            Buat Booking
          </Link>
        </Button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card size="sm">
          <CardHeader>
            <CardDescription>Booking hari ini</CardDescription>
            <CardAction className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-full">
              <CalendarCheck2 />
            </CardAction>
          </CardHeader>
          <CardContent className="flex items-end justify-between gap-4">
            <div>
              <p className="text-3xl font-semibold tracking-tight">18</p>
              <p className="text-muted-foreground mt-1 text-xs">
                7 akan bermain
              </p>
            </div>
            <Badge variant="secondary">
              <ArrowUpRight data-icon="inline-start" />
              12%
            </Badge>
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardDescription>Sesi terpakai</CardDescription>
            <CardAction className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-full">
              <Clock3 />
            </CardAction>
          </CardHeader>
          <CardContent className="flex items-end justify-between gap-4">
            <div>
              <p className="text-3xl font-semibold tracking-tight">31</p>
              <p className="text-muted-foreground mt-1 text-xs">
                dari 48 sesi tersedia
              </p>
            </div>
            <Badge variant="outline">65% terisi</Badge>
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardDescription>Pembayaran bersih</CardDescription>
            <CardAction className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-full">
              <Banknote />
            </CardAction>
          </CardHeader>
          <CardContent className="flex items-end justify-between gap-4">
            <div>
              <p className="text-2xl font-semibold tracking-tight">Rp3,85jt</p>
              <p className="text-muted-foreground mt-1 text-xs">
                diterima hari ini
              </p>
            </div>
            <Badge variant="secondary">
              <ArrowUpRight data-icon="inline-start" />
              8,4%
            </Badge>
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardDescription>Sisa tagihan</CardDescription>
            <CardAction className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-full">
              <ReceiptText />
            </CardAction>
          </CardHeader>
          <CardContent className="flex items-end justify-between gap-4">
            <div>
              <p className="text-2xl font-semibold tracking-tight">Rp650rb</p>
              <p className="text-muted-foreground mt-1 text-xs">
                dari 4 booking
              </p>
            </div>
            <Badge variant="outline">
              <ArrowDownRight data-icon="inline-start" />
              Perlu ditagih
            </Badge>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHeader>
            <CardTitle>Jadwal hari ini</CardTitle>
            <CardDescription>
              Booking yang sedang dan akan berlangsung di seluruh lapangan.
            </CardDescription>
            <CardAction>
              <Badge variant="outline">18 booking</Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col">
            {bookings.map((booking, index) => (
              <div key={`${booking.time}-${booking.field}`}>
                {index > 0 ? <Separator /> : null}
                <div className="grid gap-3 py-4 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-center">
                  <div>
                    <p className="font-medium tabular-nums">{booking.time}</p>
                    <p className="text-muted-foreground text-xs">
                      Lapangan {booking.field}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{booking.customer}</p>
                    <p className="text-muted-foreground text-xs">
                      {booking.detail}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <Badge variant="secondary">{booking.payment}</Badge>
                    <Badge
                      variant={
                        booking.status === "Checked In" ? "default" : "outline"
                      }
                    >
                      {booking.status}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader>
            <CardTitle>Arus pembayaran</CardTitle>
            <CardDescription>Transaksi terverifikasi hari ini.</CardDescription>
            <CardAction className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-full">
              <CircleDollarSign />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <div>
              <p className="text-muted-foreground text-sm">Pembayaran bersih</p>
              <p className="mt-1 text-3xl font-semibold tracking-tight">
                Rp3.850.000
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Target harian</span>
                <span className="font-medium">84%</span>
              </div>
              <Progress value={84} />
            </div>
            <div className="bg-muted rounded-3xl p-4">
              <div className="flex items-center justify-between gap-4 py-2 text-sm">
                <span className="text-muted-foreground">Payment</span>
                <span className="font-medium">Rp4.100.000</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between gap-4 py-2 text-sm">
                <span className="text-muted-foreground">Refund</span>
                <span className="font-medium">Rp250.000</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between gap-4 py-2 text-sm">
                <span className="text-muted-foreground">Pending</span>
                <span className="font-medium">Rp400.000</span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">12 transaksi</p>
                <p className="text-muted-foreground text-xs">
                  10 Payment · 2 Refund
                </p>
              </div>
              <Badge variant="secondary">Terverifikasi</Badge>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader>
            <CardTitle>Performa lapangan</CardTitle>
            <CardDescription>
              Tingkat pemakaian sesi selama hari ini.
            </CardDescription>
            <CardAction>
              <Badge variant="secondary">Rata-rata 69%</Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            {fieldPerformance.map((field) => (
              <div key={field.name} className="flex flex-col gap-2">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="font-medium">{field.name}</p>
                    <p className="text-muted-foreground text-xs">
                      {field.detail}
                    </p>
                  </div>
                  <span className="text-sm font-medium tabular-nums">
                    {field.value}%
                  </span>
                </div>
                <Progress value={field.value} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>Pelanggan terkini</CardTitle>
            <CardDescription>
              Aktivitas pelanggan yang bermain hari ini.
            </CardDescription>
            <CardAction className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-full">
              <Users />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {customers.map((customer) => (
              <div key={customer.name} className="flex items-center gap-3">
                <div className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                  {customer.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{customer.name}</p>
                  <p className="text-muted-foreground text-xs">
                    {customer.detail}
                  </p>
                </div>
                <Badge
                  variant={customer.tag === "Baru" ? "outline" : "secondary"}
                >
                  {customer.tag}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
