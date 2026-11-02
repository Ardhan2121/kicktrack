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

const ALLOWED: Record<Booking["status"], BookingStatusTransition["status"][]> =
  {
    booked: ["checked-in", "no-show"],
    "checked-in": ["completed"],
    completed: [],
    "no-show": [],
  };

const NEEDS_PAID: ReadonlySet<BookingStatusTransition["status"]> = new Set([
  "checked-in",
  "completed",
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
    const updated = await this.prisma.$transaction(async (tx) => {
      const next = await tx.booking.update({
        where: { id },
        data: { status: input.status },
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
          description: `${row.status} menjadi ${input.status}.`,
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
