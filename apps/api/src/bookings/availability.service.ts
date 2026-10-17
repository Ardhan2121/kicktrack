import { Injectable, NotFoundException } from "@nestjs/common";
import type {
  AvailabilityQuery,
  AvailabilityResponse,
  AvailabilitySession,
} from "@repo/contracts/bookings";
import type { VenueOperatingHour } from "@repo/contracts/venue";

import { PrismaService } from "../prisma/prisma.service.js";
import { venueNowParts } from "./venue-clock.js";

const CLOSED_REASON = "Venue tutup pada tanggal tersebut.";
const PAST_REASON = "Waktu mulai sudah lewat.";
const NO_TARIFF_REASON = "Ada sesi yang belum memiliki tarif aktif.";
const NO_UNIT_REASON =
  "Tidak ada unit yang tersedia selama seluruh sesi tersebut.";

function getIsoWeekday(date: string): number {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day === 0 ? 7 : day;
}

function parseTimeToMinutes(value: string): number {
  const [hours = 0, minutes = 0] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

function toDays(value: unknown): number[] {
  return Array.isArray(value)
    ? value.filter((day): day is number => typeof day === "number")
    : [];
}

function toOperatingHours(value: unknown): VenueOperatingHour[] {
  return Array.isArray(value)
    ? (value as VenueOperatingHour[]).filter(
        (hour) =>
          hour &&
          typeof hour.day === "number" &&
          typeof hour.isOpen === "boolean",
      )
    : [];
}

function timesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
) {
  return aStart < bEnd && bStart < aEnd;
}

interface TakenSession {
  fieldUnitId: string;
  startTime: string;
  endTime: string;
}

@Injectable()
export class AvailabilityService {
  constructor(private readonly prisma: PrismaService) {}

  async getAvailability(
    query: AvailabilityQuery,
  ): Promise<AvailabilityResponse> {
    const type = await this.prisma.fieldType.findUnique({
      where: { id: query.fieldTypeId },
    });
    if (!type || !type.isActive) {
      throw new NotFoundException({
        code: "FIELD_TYPE_NOT_FOUND",
        message: "Tipe lapangan tidak ditemukan.",
      });
    }

    const settings = await this.prisma.venueSettings.findFirst();
    const now = settings?.timezone
      ? venueNowParts(settings.timezone)
      : undefined;
    if (
      now &&
      (query.date < now.date ||
        (query.date === now.date && query.startTime <= now.time))
    ) {
      return this.unavailable([], 0, 0, PAST_REASON);
    }

    const operatingHour = toOperatingHours(settings?.operatingHours).find(
      (hour) => hour.day === getIsoWeekday(query.date),
    );
    const endTime = minutesToTime(
      parseTimeToMinutes(query.startTime) + query.sessions * 60,
    );

    if (!operatingHour || !operatingHour.isOpen) {
      return this.unavailable([], 0, 0, CLOSED_REASON);
    }
    if (
      query.startTime < operatingHour.openTime ||
      endTime > operatingHour.closeTime
    ) {
      return this.unavailable(
        [],
        0,
        0,
        `Di luar jam operasional (${operatingHour.openTime}-${operatingHour.closeTime}).`,
      );
    }

    const sessions = await this.quoteSessions(query);
    if (!sessions) {
      return this.unavailable([], 0, 0, NO_TARIFF_REASON);
    }
    const totalPrice = sessions.reduce(
      (total, session) => total + session.pricePerSession,
      0,
    );
    const minimumDownPaymentPercent = settings?.minDownPaymentPercent ?? 0;
    const minimumDownPayment = Math.ceil(
      (totalPrice * minimumDownPaymentPercent) / 100,
    );

    const availableUnitIds = await this.findFreeUnits(
      query,
      endTime,
      sessions.map((session) => session.startTime),
    );
    if (availableUnitIds.length === 0) {
      return {
        ...this.unavailable(
          sessions,
          totalPrice,
          minimumDownPayment,
          NO_UNIT_REASON,
        ),
        minimumDownPaymentPercent,
      };
    }

    return {
      isAvailable: true,
      sessions,
      totalPrice,
      minimumDownPaymentPercent,
      minimumDownPayment,
      availableUnitIds,
    };
  }

  private unavailable(
    sessions: AvailabilitySession[],
    totalPrice: number,
    minimumDownPayment: number,
    unavailableReason: string,
  ): AvailabilityResponse {
    return {
      isAvailable: false,
      sessions,
      totalPrice,
      minimumDownPaymentPercent: 0,
      minimumDownPayment,
      availableUnitIds: [],
      unavailableReason,
    };
  }

  private async quoteSessions(
    query: AvailabilityQuery,
  ): Promise<AvailabilitySession[] | null> {
    const rules = await this.prisma.pricingRule.findMany({
      where: { fieldTypeId: query.fieldTypeId, isActive: true },
    });
    const weekday = getIsoWeekday(query.date);
    const sessions: AvailabilitySession[] = [];
    for (let index = 0; index < query.sessions; index += 1) {
      const sessionStart = minutesToTime(
        parseTimeToMinutes(query.startTime) + index * 60,
      );
      const sessionEnd = minutesToTime(parseTimeToMinutes(sessionStart) + 60);
      const rule = rules.find(
        (candidate) =>
          toDays(candidate.days).includes(weekday) &&
          candidate.startTime <= sessionStart &&
          sessionEnd <= candidate.endTime,
      );
      if (!rule) return null;
      sessions.push({
        startTime: sessionStart,
        endTime: sessionEnd,
        pricePerSession: rule.pricePerSession,
      });
    }
    return sessions;
  }

  private async findFreeUnits(
    query: AvailabilityQuery,
    endTime: string,
    slotStarts: string[],
  ): Promise<string[]> {
    const units = await this.prisma.fieldUnit.findMany({
      where: { fieldTypeId: query.fieldTypeId, isActive: true },
      orderBy: { name: "asc" },
      select: { id: true },
    });
    if (units.length === 0) return [];
    const taken = await this.prisma.bookingSession.findMany({
      where: {
        fieldUnitId: { in: units.map((unit) => unit.id) },
        date: query.date,
        startTime: { in: slotStarts },
      },
      include: { booking: { select: { status: true } } },
    });
    const blocking: TakenSession[] = taken
      .filter((session) => session.booking.status !== "no-show")
      .map((session) => ({
        fieldUnitId: session.fieldUnitId,
        startTime: session.startTime,
        endTime: session.endTime,
      }));
    return units
      .filter(
        (unit) =>
          !blocking.some(
            (session) =>
              session.fieldUnitId === unit.id &&
              timesOverlap(
                session.startTime,
                session.endTime,
                query.startTime,
                endTime,
              ),
          ),
      )
      .map((unit) => unit.id);
  }
}
