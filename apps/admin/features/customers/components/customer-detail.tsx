"use client";

import type { Customer, CustomerFormValues } from "@repo/contracts/customers";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getInitials,
} from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@repo/ui/components/alert-dialog";
import { Avatar, AvatarFallback } from "@repo/ui/components/avatar";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Separator } from "@repo/ui/components/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@repo/ui/components/tabs";
import {
  ArrowLeft,
  CalendarCheck2,
  CircleDollarSign,
  Pencil,
  UserCheck,
  UserX,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { formatPhoneNumberIntl } from "react-phone-number-input";

import { ApiError } from "@/lib/api/shared";
import { useCustomer } from "@/features/customers/hooks/use-customer";
import { useCustomerMutations } from "@/features/customers/hooks/use-customer-mutations";

import {
  TransactionStatusBadge,
  TransactionTypeBadge,
} from "@/features/transactions/components/transaction-badges";

import { CustomerSegmentBadge, CustomerStatusBadge } from "./customer-badges";
import { CustomerFormSheet } from "./customer-form-sheet";
import { toE164 } from "../lib/phone";
import { CUSTOMER_BOOKING_LABELS } from "../constants/customer-labels";

interface CustomerDetailProps {
  initialCustomer: Customer;
}

export function CustomerDetail({ initialCustomer }: CustomerDetailProps) {
  const { customer: liveCustomer, mutate } = useCustomer(
    initialCustomer.id,
    initialCustomer,
  );
  const { saveCustomer: persistCustomer, changeStatus: updateStatus } =
    useCustomerMutations();
  const customer = liveCustomer ?? initialCustomer;
  const [formOpen, setFormOpen] = useState(false);

  function toastCustomerError(error: unknown) {
    if (error instanceof ApiError && error.code === "CUSTOMER_PHONE_CONFLICT") {
      toast.error("Nomor telepon sudah dipakai pelanggan lain.");
    } else if (
      error instanceof ApiError &&
      error.code === "CUSTOMER_NOT_FOUND"
    ) {
      toast.error("Data sudah berubah, memuat ulang halaman.");
      void mutate();
    } else if (error instanceof ApiError && error.code === "FORBIDDEN") {
      toast.error("Tidak punya akses untuk mengubah data pelanggan.");
    } else if (error instanceof ApiError) {
      toast.error(error.message);
    } else {
      toast.error("Gagal menyimpan. Silakan coba lagi.");
    }
  }

  async function saveCustomer(values: CustomerFormValues) {
    try {
      await persistCustomer(customer.id, values);
      toast.success("Pelanggan diperbarui.");
    } catch (error) {
      toastCustomerError(error);
      throw error;
    }
  }

  async function confirmStatusChange() {
    try {
      await updateStatus(customer.id, !customer.isActive);
      toast.success(
        customer.isActive
          ? "Pelanggan dinonaktifkan."
          : "Pelanggan diaktifkan kembali.",
      );
    } catch (error) {
      toastCustomerError(error);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <Button variant="ghost" size="sm" className="self-start" asChild>
        <Link href="/customers">
          <ArrowLeft data-icon="inline-start" />
          Kembali ke pelanggan
        </Link>
      </Button>

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-center gap-4">
          <Avatar className="size-14">
            <AvatarFallback>{getInitials(customer.name)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                {customer.name}
              </h1>
              <CustomerSegmentBadge segment={customer.segment} />
              <CustomerStatusBadge isActive={customer.isActive} />
            </div>
            <p className="text-muted-foreground text-sm">
              {customer.teamName || "Tanpa nama tim"} · Terdaftar{" "}
              {formatDateTime(customer.registeredAt)}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setFormOpen(true)}>
            <Pencil data-icon="inline-start" />
            Edit
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant={customer.isActive ? "destructive" : "default"}>
                {customer.isActive ? (
                  <UserX data-icon="inline-start" />
                ) : (
                  <UserCheck data-icon="inline-start" />
                )}
                {customer.isActive ? "Nonaktifkan" : "Aktifkan"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {customer.isActive
                    ? "Nonaktifkan pelanggan?"
                    : "Aktifkan pelanggan?"}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {customer.isActive
                    ? "Pelanggan tidak dapat dipilih untuk booking baru, tetapi seluruh riwayatnya tetap tersimpan."
                    : "Pelanggan dapat kembali dipilih saat membuat booking baru."}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction
                  variant={customer.isActive ? "destructive" : "default"}
                  onClick={confirmStatusChange}
                >
                  Konfirmasi
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Booking selesai"
          value={String(customer.statistics.completedBookings)}
          description="Kunjungan tervalidasi"
        />
        <StatCard
          label="Pembayaran bersih"
          value={formatCurrency(customer.statistics.netPayments)}
          description="Payment dikurangi refund"
        />
        <StatCard
          label="Kunjungan terakhir"
          value={formatDateTime(customer.statistics.lastCompletedAt)}
          description="Booking completed terbaru"
        />
        <StatCard
          label="No-show"
          value={String(customer.statistics.noShows)}
          description="Sepanjang riwayat"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Profil pelanggan</CardTitle>
            <CardDescription>
              Kontak dan catatan yang dapat digunakan oleh tim operasional.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <ProfileItem
              label="Nomor telepon"
              value={formatPhoneNumberIntl(toE164(customer.phone))}
            />
            <ProfileItem
              label="Email"
              value={customer.email || "Belum diisi"}
            />
            <ProfileItem
              label="Nama tim"
              value={customer.teamName || "Belum diisi"}
            />
            <ProfileItem
              label="Status"
              value={
                customer.isActive
                  ? "Dapat membuat booking"
                  : "Tidak dapat membuat booking"
              }
            />
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Separator />
              <p className="text-muted-foreground text-xs font-medium uppercase">
                Catatan internal
              </p>
              <p>{customer.notes || "Belum ada catatan internal."}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Preferensi bermain</CardTitle>
            <CardDescription>
              Dihitung dari booking yang telah selesai.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <ProfileItem
              label="Tipe favorit"
              value={customer.preferences.fieldType || "Belum tersedia"}
            />
            <ProfileItem
              label="Unit favorit"
              value={customer.preferences.fieldUnit || "Belum tersedia"}
            />
            <ProfileItem
              label="Hari favorit"
              value={customer.preferences.day || "Belum tersedia"}
            />
            <ProfileItem
              label="Jam favorit"
              value={customer.preferences.time || "Belum tersedia"}
            />
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Aktivitas pelanggan</CardTitle>
          <CardDescription>
            Riwayat booking dan transaksi yang berkaitan dengan pelanggan ini.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="bookings">
            <TabsList>
              <TabsTrigger value="bookings">
                <CalendarCheck2 data-icon="inline-start" />
                Booking
              </TabsTrigger>
              <TabsTrigger value="transactions">
                <CircleDollarSign data-icon="inline-start" />
                Pembayaran
              </TabsTrigger>
            </TabsList>
            <TabsContent value="bookings">
              <BookingsTable customer={customer} />
            </TabsContent>
            <TabsContent value="transactions">
              <TransactionsTable customer={customer} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <CustomerFormSheet
        key={customer.id}
        customer={customer}
        open={formOpen}
        onOpenChange={setFormOpen}
        onSave={saveCustomer}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tracking-tight">{value}</p>
        <p className="text-muted-foreground mt-1 text-xs">{description}</p>
      </CardContent>
    </Card>
  );
}

function ProfileItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-muted-foreground text-xs font-medium uppercase">
        {label}
      </p>
      <p className="font-medium">{value}</p>
    </div>
  );
}

function BookingsTable({ customer }: { customer: Customer }) {
  if (customer.bookings.length === 0)
    return (
      <p className="text-muted-foreground py-10 text-center">
        Belum ada riwayat booking.
      </p>
    );

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>Jadwal</TableHead>
          <TableHead>Lapangan</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Sisa</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customer.bookings.map((booking) => (
          <TableRow key={booking.id}>
            <TableCell className="font-medium">{booking.id}</TableCell>
            <TableCell>
              {formatDate(booking.date)} · {booking.time}
            </TableCell>
            <TableCell>{booking.field}</TableCell>
            <TableCell>
              <Badge
                variant={
                  booking.status === "completed" ? "default" : "secondary"
                }
              >
                {CUSTOMER_BOOKING_LABELS[booking.status]}
              </Badge>
            </TableCell>
            <TableCell>{formatCurrency(booking.total)}</TableCell>
            <TableCell>{formatCurrency(booking.outstanding)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function TransactionsTable({ customer }: { customer: Customer }) {
  if (customer.transactions.length === 0)
    return (
      <p className="text-muted-foreground py-10 text-center">
        Belum ada riwayat pembayaran.
      </p>
    );

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>Booking</TableHead>
          <TableHead>Waktu</TableHead>
          <TableHead>Jenis</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Nominal</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customer.transactions.map((transaction) => (
          <TableRow key={transaction.id}>
            <TableCell className="font-medium">{transaction.id}</TableCell>
            <TableCell>{transaction.bookingId}</TableCell>
            <TableCell>{formatDateTime(transaction.createdAt)}</TableCell>
            <TableCell>
              <TransactionTypeBadge type={transaction.type} />
            </TableCell>
            <TableCell>
              <TransactionStatusBadge status={transaction.status} />
            </TableCell>
            <TableCell>{formatCurrency(transaction.amount)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
