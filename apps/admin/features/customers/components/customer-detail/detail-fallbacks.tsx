import { Alert, AlertDescription, AlertTitle } from "@repo/ui/components/alert";
import { Button } from "@repo/ui/components/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@repo/ui/components/empty";
import { CalendarPlus, TriangleAlert } from "lucide-react";
import Link from "next/link";

export function BlockError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Alert variant="destructive">
      <TriangleAlert />
      <AlertTitle>{message}</AlertTitle>
      <AlertDescription className="mt-2">
        <Button variant="outline" size="sm" className="mt-1 self-start" onClick={onRetry}>
          Coba lagi
        </Button>
      </AlertDescription>
    </Alert>
  );
}

export function EmptyBlock({
  title = "Belum ada kunjungan",
  actionLabel = "Buat Booking",
  customerId,
}: {
  title?: string;
  actionLabel?: string;
  customerId?: string;
}) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CalendarPlus />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>Ajak pelanggan main pertama kali.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" asChild>
          <Link
            href={customerId ? `/schedule?customerId=${customerId}` : "/schedule"}
          >
            {actionLabel}
          </Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}
