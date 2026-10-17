import { Button } from "@repo/ui/components/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@repo/ui/components/empty";
import Link from "next/link";

export default function BookingNotFound() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>Booking tidak ditemukan</EmptyTitle>
        <EmptyDescription>
          ID booking tidak ditemukan di sistem.
        </EmptyDescription>
      </EmptyHeader>
      <Button asChild>
        <Link href="/schedule">Kembali ke jadwal</Link>
      </Button>
    </Empty>
  );
}
