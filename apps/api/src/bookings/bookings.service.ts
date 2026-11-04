import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type {
  AvailabilityResponse,
  Booking,
  CreateBookingRequest,
} from "@repo/contracts/bookings";
import { Prisma } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service.js";
import {
  AvailabilityService,
  minutesToTime,
  parseTimeToMinutes,
} from "./availability.service.js";
import {
  newBookingCode,
  newReceiptNumber,
  todayIsoDate,
} from "./booking-code.js";
import { type BookingResponseRow, toBooking } from "./bookings.mapper.js";

const MAX_CODE_ATTEMPTS = 5;
const INITIAL_STATUS = "booked";
const PAYMENT_TYPE = "payment";
const VERIFIED_STATUS = "verified";

function isUniqueViolation(error: unknown): string[] | null {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002" &&
    Array.isArray(error.meta?.target)
  ) {
    return error.meta.target as string[];
  }
  return null;
}

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly availability: AvailabilityService,
  ) {}

  async create(
    input: CreateBookingRequest,
    actorId: string,
    actorName: string,
  ): Promise<Booking> {
    const customer = await this.prisma.customer.findUnique({
      where: { id: input.customerId },
    });
    if (!customer) {
      throw new NotFoundException({
        code: "CUSTOMER_NOT_FOUND",
        message: "Pelanggan tidak ditemukan.",
      });
    }
    if (!customer.isActive) {
      throw new ForbiddenException({
        code: "CUSTOMER_INACTIVE",
        message: "Pelanggan sudah dinonaktifkan.",
      });
    }

    const quote = await this.availability.getAvailability({
      date: input.date,
      fieldTypeId: input.fieldTypeId,
      startTime: input.startTime,
      sessions: input.sessionCount,
    });
    if (!quote.isAvailable) {
      throw new ConflictException({
        code: "SLOT_UNAVAILABLE",
        message: quote.unavailableReason ?? "Slot tidak tersedia.",
      });
    }
    const unitId = this.resolveUnitId(input, quote);

    if (
      input.paymentAmount <= 0 ||
      input.paymentAmount < quote.minimumDownPayment
    ) {
      throw new BadRequestException({
        code: "INSUFFICIENT_DOWN_PAYMENT",
        message: `Uang muka minimal ${quote.minimumDownPayment}.`,
      });
    }
    if (input.paymentAmount > quote.totalPrice) {
      throw new BadRequestException({
        code: "PAYMENT_EXCEEDS_TOTAL",
        message: `Pembayaran tidak boleh melebihi total ${quote.totalPrice}.`,
      });
    }

    for (let attempt = 1; ; attempt += 1) {
      try {
        const created = await this.insertBooking(
          input,
          actorId,
          actorName,
          unitId,
          quote,
        );
        return toBooking(created as BookingResponseRow);
      } catch (error) {
        const target = isUniqueViolation(error);
        if (
          target &&
          target.some(
            (field) => field === "code" || field === "receiptNumber",
          ) &&
          attempt < MAX_CODE_ATTEMPTS
        ) {
          continue;
        }
        this.rethrowIfSlotTaken(error);
        throw error;
      }
    }
  }

  async list(): Promise<Booking[]> {
    const rows = await this.prisma.booking.findMany({
      include: {
        customer: true,
        fieldType: true,
        fieldUnit: true,
        sessions: { orderBy: { startTime: "asc" } },
        transactions: { orderBy: { createdAt: "asc" } },
        activities: { orderBy: { createdAt: "desc" } },
        createdBy: { select: { name: true } },
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });
    return rows.map((row) => toBooking(row as BookingResponseRow));
  }

  async findById(id: string): Promise<Booking> {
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
    return toBooking(row as BookingResponseRow);
  }

  private resolveUnitId(
    input: CreateBookingRequest,
    quote: AvailabilityResponse,
  ): string {
    if (input.fieldUnitId) {
      if (!quote.availableUnitIds.includes(input.fieldUnitId)) {
        throw new ConflictException({
          code: "SLOT_UNAVAILABLE",
          message: "Unit yang dipilih tidak tersedia pada jam tersebut.",
        });
      }
      return input.fieldUnitId;
    }
    const fallback = quote.availableUnitIds[0];
    if (!fallback) {
      throw new ConflictException({
        code: "SLOT_UNAVAILABLE",
        message: "Tidak ada unit yang tersedia pada jam tersebut.",
      });
    }
    return fallback;
  }

  private insertBooking(
    input: CreateBookingRequest,
    actorId: string,
    actorName: string,
    unitId: string,
    quote: AvailabilityResponse,
  ) {
    // Single nested create = satu transaksi atomik: booking + sesi +
    // transaksi DP masuk bersamaan, atau semuanya batal.
    return this.prisma.booking.create({
      data: {
        code: newBookingCode(input.date),
        customerId: input.customerId,
        source: input.source,
        fieldTypeId: input.fieldTypeId,
        fieldUnitId: unitId,
        date: input.date,
        // Snapshot rentang sesi: quote tersedia berarti sesi berurut
        // sessionCount jam mulai dari input.startTime.
        startTime: input.startTime,
        endTime: minutesToTime(
          parseTimeToMinutes(input.startTime) + input.sessionCount * 60,
        ),
        status: INITIAL_STATUS,
        totalPrice: quote.totalPrice,
        minimumDownPaymentPercent: quote.minimumDownPaymentPercent,
        minimumDownPayment: quote.minimumDownPayment,
        createdById: actorId,
        sessions: {
          create: quote.sessions.map((session) => ({
            fieldUnitId: unitId,
            date: input.date,
            startTime: session.startTime,
            endTime: session.endTime,
            pricePerSession: session.pricePerSession,
          })),
        },
        transactions: {
          create: {
            receiptNumber: newReceiptNumber(todayIsoDate()),
            type: PAYMENT_TYPE,
            status: VERIFIED_STATUS,
            amount: input.paymentAmount,
            createdById: actorId,
            verifiedById: actorId,
            verifiedAt: new Date(),
          },
        },
        activities: {
          create: {
            title: "Booking dibuat",
            description: `Dibuat via ${input.source}, DP awal Rp${input.paymentAmount}.`,
            afterValue: { status: INITIAL_STATUS },
            actorId,
            actorName,
          },
        },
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
  }

  private rethrowIfSlotTaken(error: unknown): void {
    if (isUniqueViolation(error)) {
      throw new ConflictException({
        code: "SLOT_UNAVAILABLE",
        message: "Slot baru saja dipesan pelanggan lain.",
      });
    }
  }
}
