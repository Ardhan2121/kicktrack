import { Injectable } from "@nestjs/common";
import type {
  ScheduleData,
  ScheduleEntry,
  ScheduleQuery,
} from "@repo/contracts/schedule";

import { PrismaService } from "../prisma/prisma.service.js";

interface SessionRow {
  id: string;
  fieldUnitId: string;
  date: string;
  startTime: string;
  endTime: string;
  booking: {
    id: string;
    code: string;
    fieldTypeId: string;
    status: string;
    totalPrice: number;
    customer: { name: string };
  };
}

function toEntry(session: SessionRow): ScheduleEntry {
  return {
    id: session.id,
    bookingId: session.booking.id,
    code: session.booking.code,
    fieldTypeId: session.booking.fieldTypeId,
    fieldUnitId: session.fieldUnitId,
    date: session.date,
    startTime: session.startTime,
    endTime: session.endTime,
    customerName: session.booking.customer.name,
    status: session.booking.status as ScheduleEntry["status"],
    totalPrice: session.booking.totalPrice,
  };
}

@Injectable()
export class ScheduleService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ScheduleQuery): Promise<ScheduleData> {
    const sessions = await this.prisma.bookingSession.findMany({
      where: {
        date: query.date,
        ...(query.fieldTypeId
          ? { booking: { fieldTypeId: query.fieldTypeId } }
          : {}),
      },
      include: {
        booking: { include: { customer: { select: { name: true } } } },
      },
      orderBy: [{ fieldUnitId: "asc" }, { startTime: "asc" }],
    });
    return { entries: (sessions as SessionRow[]).map(toEntry) };
  }
}
