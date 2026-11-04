import type { Customer } from "@repo/contracts/customers";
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
import { Button } from "@repo/ui/components/button";
import { MessageCircle, Pencil, Plus, UserCheck, UserX } from "lucide-react";
import Link from "next/link";

import { CustomerSegmentBadge } from "../customer-badges";
import { CustomerAvatar } from "../customer-avatar";
import { EntityStatusBadge } from "@/features/shared/entity-status-badge";
import { toLocalPhone, toWaLink } from "../../lib/detail-derive";
import { useFormat } from "@/features/venue/hooks/use-venue-datetime";
import { cn } from "@/lib/utils";

interface DetailHeaderProps {
  customer: Customer;
  canManage: boolean;
  onEdit: () => void;
  onConfirmStatusChange: () => void;
  className?: string;
  style?: React.CSSProperties;
}

export function DetailHeader({
  customer,
  canManage,
  onEdit,
  onConfirmStatusChange,
  className,
  style,
}: DetailHeaderProps) {
  const { formatDate } = useFormat();
  return (
    <header
      style={style}
      className={cn(
        "bg-background/95 sticky top-0 z-20 -mx-1 border-b px-1 py-3 backdrop-blur",
        className,
      )}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <CustomerAvatar name={customer.name} className="size-12 shrink-0" />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <h1 className="truncate text-2xl font-bold tracking-tight md:text-[28px] md:leading-8">
                {customer.name}
              </h1>
              <CustomerSegmentBadge segment={customer.segment} />
              <EntityStatusBadge isActive={customer.isActive} />
            </div>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-medium">
              <span>{toLocalPhone(customer.phone)}</span>
              <span aria-hidden className="text-muted-foreground font-normal">
                ·
              </span>
              <span>{customer.teamName || "Tanpa nama tim"}</span>
            </p>
            <p className="text-muted-foreground text-xs">
              Terdaftar {formatDate(customer.registeredAt)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <a
              href={toWaLink(customer.phone)}
              target="_blank"
              rel="noreferrer"
              aria-label={`Buka WhatsApp ${customer.name}`}
            >
              <MessageCircle data-icon="inline-start" />
              WhatsApp
            </a>
          </Button>
          <Button size="sm" asChild>
            <Link
              href={`/schedule?customerId=${customer.id}`}
              aria-label={`Buat booking untuk ${customer.name}`}
            >
              <Plus data-icon="inline-start" />
              Buat Booking
            </Link>
          </Button>
          {canManage && (
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Pencil data-icon="inline-start" />
              Edit
            </Button>
          )}
          {canManage && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant={customer.isActive ? "destructive" : "default"}
                  size="sm"
                >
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
                    onClick={onConfirmStatusChange}
                  >
                    Konfirmasi
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    </header>
  );
}
