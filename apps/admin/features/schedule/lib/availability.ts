import type { FieldUnit } from "@repo/contracts/fields";
import type { PricingData } from "@repo/contracts/pricing";
import type { ScheduleEntry } from "@repo/contracts/schedule";
import type { VenueSettings } from "@repo/contracts/venue";
import type { Weekday } from "@repo/contracts/weekdays";

import {
  entriesOverlap,
  getIsoWeekday,
  minutesToTime,
  parseTimeToMinutes,
} from "./schedule";

export interface AvailabilityRequest {
  fieldTypeId: string;
  fieldUnitId?: string;
  date: string;
  startTime: string;
  sessionCount: number;
}

export interface QuotedSession {
  startTime: string;
  endTime: string;
  pricePerSession: number;
}

export interface AvailabilityQuote {
  isAvailable: boolean;
  fieldUnit?: FieldUnit;
  sessions: QuotedSession[];
  totalPrice: number;
  minimumDownPayment: number;
  unavailableReason?: string;
}

interface AvailabilityDependencies {
  units: FieldUnit[];
  entries: ScheduleEntry[];
  pricing: PricingData;
  venue: VenueSettings;
}

function getRequestEndTime(request: AvailabilityRequest): string {
  return minutesToTime(
    parseTimeToMinutes(request.startTime) + request.sessionCount * 60,
  );
}

function buildSessions(
  request: AvailabilityRequest,
  weekday: Weekday,
  pricing: PricingData,
): QuotedSession[] | null {
  const sessions: QuotedSession[] = [];
  const priceByStart = new Map(
    pricing.slots
      .filter(
        (slot) =>
          slot.fieldTypeId === request.fieldTypeId && slot.day === weekday,
      )
      .map((slot) => [slot.startTime, slot.pricePerSession]),
  );

  for (let index = 0; index < request.sessionCount; index += 1) {
    const sessionStart = minutesToTime(
      parseTimeToMinutes(request.startTime) + index * 60,
    );
    const sessionEnd = minutesToTime(parseTimeToMinutes(sessionStart) + 60);

    const price = priceByStart.get(sessionStart);
    if (price === undefined) return null;
    sessions.push({
      startTime: sessionStart,
      endTime: sessionEnd,
      pricePerSession: price,
    });
  }

  return sessions;
}

export function calculateAvailabilityQuote(
  request: AvailabilityRequest,
  dependencies: AvailabilityDependencies,
): AvailabilityQuote {
  const weekday = getIsoWeekday(request.date);
  const operatingHour = dependencies.venue.operatingHours.find(
    (hour) => hour.day === weekday,
  );
  const endTime = getRequestEndTime(request);

  if (!operatingHour || !operatingHour.isOpen) {
    return {
      isAvailable: false,
      sessions: [],
      totalPrice: 0,
      minimumDownPayment: 0,
      unavailableReason: "Venue tutup pada tanggal tersebut.",
    };
  }

  if (
    request.startTime < operatingHour.openTime ||
    endTime > operatingHour.closeTime
  ) {
    return {
      isAvailable: false,
      sessions: [],
      totalPrice: 0,
      minimumDownPayment: 0,
      unavailableReason: `Di luar jam operasional (${operatingHour.openTime}-${operatingHour.closeTime}).`,
    };
  }

  const sessions = buildSessions(request, weekday, dependencies.pricing);
  if (!sessions) {
    return {
      isAvailable: false,
      sessions: [],
      totalPrice: 0,
      minimumDownPayment: 0,
      unavailableReason: "Tarif untuk salah satu sesi belum diatur.",
    };
  }

  const totalPrice = sessions.reduce(
    (total, session) => total + session.pricePerSession,
    0,
  );
  const minimumDownPayment = Math.ceil(
    (totalPrice * dependencies.venue.minDownPaymentPercent) / 100,
  );

  const fieldUnit = dependencies.units.find(
    (unit) =>
      unit.isActive &&
      unit.fieldTypeId === request.fieldTypeId &&
      (!request.fieldUnitId || unit.id === request.fieldUnitId) &&
      !dependencies.entries.some(
        (entry) =>
          entry.date === request.date &&
          entry.fieldUnitId === unit.id &&
          entry.status !== "no-show" &&
          entry.status !== "cancelled" &&
          entriesOverlap(
            entry.startTime,
            entry.endTime,
            request.startTime,
            endTime,
          ),
      ),
  );

  if (!fieldUnit) {
    return {
      isAvailable: false,
      sessions,
      totalPrice,
      minimumDownPayment,
      unavailableReason:
        "Tidak ada unit yang tersedia selama seluruh sesi tersebut.",
    };
  }

  return {
    isAvailable: true,
    fieldUnit,
    sessions,
    totalPrice,
    minimumDownPayment,
  };
}
