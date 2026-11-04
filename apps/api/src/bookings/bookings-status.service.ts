import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Booking } from "@repo/contracts/bookings";
import type { BookingStatusTransition } from "@repo/contracts/bookings/request";

import { PrismaService } from "../prisma/prisma.service.js";
import { outstanding } from "./booking-money.js";
import { type BookingResponseRow, toBooking } from "./bookings.mapper.js";
import { venueNowParts } from "./venue-clock.js";

const ALLOWED: Record<Booking["status"], BookingStatusTransition["status"][]> =
  {
    booked: ["checked-in", "no-show", "cancelled"],
    "checked-in": ["completed"],
    completed: [],
    "no-show": [],
    cancelled: [],
  };

const NEEDS_PAID: ReadonlySet<BookingStatusTransition["status"]> = new Set([
  "checked-in",
  "completed",
]);

/** Hanya boleh dieksekusi di tanggal booking itu sendiri (jam venue). */
const DATE_GATED: ReadonlySet<BookingStatusTransition["status"]> = new Set([
  "checked-in",
  "no-show",
]);

/** Baru valid setelah sesi dimulai: check-in (sedang bermain) & absen. */
const SESSION_GATED: ReadonlySet<BookingStatusTransition["status"]> = new Set([
  "checked-in",
  "no-show",
]);

/** Melepas slot: sesi dihapus supaya jam yang sama bisa di-rebook. */
const RELEASES_SLOT: ReadonlySet<BookingStatusTransition["status"]> = new Set([
  "no-show",
  "cancelled",
]);

export function isTransitionAllowed(
  from: Booking["status"],
  to: BookingStatusTransition["status"],
): boolean {
  return ALLOWED[from]?.includes(to) ?? false;
}

@Injectable()
export class BookingsStatusService {
  constructor(private readonly prisma: PrismaService) {}

  async changeStatus(
    id: string,
    input: BookingStatusTransition,
    actorId: string,
    actorName: string,
  ): Promise<Booking> {
    const row = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        customer: true,
        fieldType: true,
        fieldUnit: true,
        sessions: { orderBy: { startTime: "asc" } },
        transactions: { orderBy: { createdAt: "asc" } },
        activities: { orderBy: { createdAt: "desc" } },
        createdBy: { select: { name: true } },
      },
    });
    if (!row) {
      throw new NotFoundException({
        code: "BOOKING_NOT_FOUND",
        message: "Booking tidak ditemukan.",
      });
    }
    if (!isTransitionAllowed(row.status as Booking["status"], input.status)) {
      throw new BadRequestException({
        code: "INVALID_STATUS_TRANSITION",
        message: `Status ${row.status} tidak bisa ke ${input.status}.`,
      });
    }
    if (NEEDS_PAID.has(input.status)) {
      const sisa = outstanding(row.totalPrice, row.transactions);
      if (sisa > 0) {
        throw new BadRequestException({
          code: "OUTSTANDING_PAYMENT_REQUIRED",
          message: `Masih ada sisa Rp${sisa}. Lunasi dulu.`,
        });
      }
    }
    if (DATE_GATED.has(input.status)) {
      const settings = await this.prisma.venueSettings.findFirst();
      const now = settings?.timezone
        ? venueNowParts(settings.timezone)
        : undefined;
      if (now && row.date !== now.date) {
        throw new BadRequestException({
          code: "BOOKING_NOT_TODAY",
          message: `Aksi ini hanya bisa dilakukan pada tanggal booking (${row.date}).`,
        });
      }
      // Sisi awal disegel (check-in = sedang bermain), sisi akhir sengaja
      // bebas di hari yang sama supaya kesiapan lupa check-in masih bisa
      // dikoreksi staf.
      const sessionStart = row.startTime ?? row.sessions.at(0)?.startTime;
      if (
        now &&
        SESSION_GATED.has(input.status) &&
        sessionStart &&
        now.time < sessionStart
      ) {
        throw new BadRequestException({
          code: "SESSION_NOT_STARTED",
          message: `Sesi belum dimulai (mulai ${sessionStart}).`,
        });
      }
    }
    const updated = await this.prisma.$transaction(async (tx) => {
      const next = await tx.booking.update({
        where: { id },
        data: {
          status: input.status,
          ...(RELEASES_SLOT.has(input.status)
            ? { sessions: { deleteMany: {} } }
            : {}),
        },
        include: {
          customer: true,
          fieldType: true,
          fieldUnit: true,
          sessions: { orderBy: { startTime: "asc" } },
          transactions: { orderBy: { createdAt: "asc" } },
          activities: { orderBy: { createdAt: "desc" } },
          createdBy: { select: { name: true } },
        },
      });
      await tx.activityLog.create({
        data: {
          bookingId: id,
          title: `Status → ${input.status}`,
          description: RELEASES_SLOT.has(input.status)
            ? `${row.status} menjadi ${input.status}. Slot dilepas; DP terhangus dan sisa tagihan dihapus.`
            : `${row.status} menjadi ${input.status}.`,
          beforeValue: { status: row.status },
          afterValue: { status: input.status },
          actorId,
          actorName,
        },
      });
      return next;
    });
    return toBooking(updated as BookingResponseRow);
  }
}
