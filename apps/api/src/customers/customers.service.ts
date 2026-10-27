import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { BookingStatus } from "@repo/contracts/enums/booking-status";
import { classifyCustomerSegment } from "@repo/contracts/enums/customer-segment";
import type {
  CreateCustomerInput,
  Customer,
  CustomerBooking,
  CustomerQuery,
  CustomerStatusUpdate,
  UpdateCustomerInput,
} from "@repo/contracts/customers";
import { normalizePhoneTo62 } from "@repo/contracts/shared/phone";
import type { Weekday } from "@repo/contracts/shared/weekday";
import type { TransactionBase } from "@repo/contracts/transactions/response";
import { Prisma } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service.js";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

interface SessionRow {
  startTime: string;
  endTime: string;
}

interface TransactionRow {
  id: string;
  receiptNumber: string;
  bookingId: string;
  createdAt: Date;
  type: string;
  status: string;
  amount: number;
}

interface BookingRow {
  id: string;
  code: string;
  date: string;
  status: string;
  totalPrice: number;
  fieldType: { name: string };
  fieldUnit: { name: string };
  sessions: SessionRow[];
  transactions: TransactionRow[];
}

interface CustomerRow {
  id: string;
  name: string;
  phone: string;
  email: string;
  teamName: string;
  notes: string;
  isActive: boolean;
  createdAt: Date;
  bookings: BookingRow[];
}

const historyInclude = {
  bookings: {
    include: {
      sessions: true,
      transactions: true,
      fieldType: true,
      fieldUnit: true,
    },
    orderBy: { date: "desc" as const },
  },
};

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: CustomerQuery): Promise<Customer[]> {
    const search = query.search?.trim() || undefined;
    const phoneVariant = search ? this.toPhoneSearchVariant(search) : "";
    const rows = await this.prisma.customer.findMany({
      where: {
        ...(query.isActive !== undefined
          ? { isActive: query.isActive === "true" }
          : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search } },
                { teamName: { contains: search } },
                ...(phoneVariant
                  ? [{ phone: { contains: phoneVariant } }]
                  : []),
              ],
            }
          : {}),
      },
      include: historyInclude,
      orderBy: { name: "asc" },
    });
    return rows.map((row) => this.toCustomer(row as CustomerRow));
  }

  async get(id: string): Promise<Customer> {
    const row = await this.prisma.customer.findUnique({
      where: { id },
      include: historyInclude,
    });
    if (!row) {
      throw new NotFoundException({
        code: "CUSTOMER_NOT_FOUND",
        message: "Pelanggan tidak ditemukan.",
      });
    }
    return this.toCustomer(row as CustomerRow);
  }

  async create(input: CreateCustomerInput): Promise<Customer> {
    const phone = normalizePhoneTo62(input.phone);
    await this.assertPhoneUnique(phone);
    try {
      const created = await this.prisma.customer.create({
        data: {
          name: input.name.trim(),
          phone,
          email: input.email,
          teamName: input.teamName.trim(),
          notes: input.notes.trim(),
        },
        include: historyInclude,
      });
      return this.toCustomer(created as CustomerRow);
    } catch (error) {
      this.rethrowIfPhoneConflict(error);
      throw error;
    }
  }

  async update(id: string, input: UpdateCustomerInput): Promise<Customer> {
    await this.ensureExists(id);
    const phone = normalizePhoneTo62(input.phone);
    await this.assertPhoneUnique(phone, id);
    try {
      const updated = await this.prisma.customer.update({
        where: { id },
        data: {
          name: input.name.trim(),
          phone,
          email: input.email,
          teamName: input.teamName.trim(),
          notes: input.notes.trim(),
        },
        include: historyInclude,
      });
      return this.toCustomer(updated as CustomerRow);
    } catch (error) {
      this.rethrowIfPhoneConflict(error);
      throw error;
    }
  }

  async updateStatus(
    id: string,
    input: CustomerStatusUpdate,
  ): Promise<Customer> {
    await this.ensureExists(id);
    const updated = await this.prisma.customer.update({
      where: { id },
      data: { isActive: input.isActive },
      include: historyInclude,
    });
    return this.toCustomer(updated as CustomerRow);
  }

  private toCustomer(row: CustomerRow, now: Date = new Date()): Customer {
    const completed = row.bookings.filter(
      (booking) => booking.status === "completed",
    );
    const cutoff = now.getTime() - THIRTY_DAYS_MS;
    const recentCompleted = completed.filter(
      (booking) => this.toDateMs(booking.date) >= cutoff,
    );
    const completedDates = completed.map((booking) => booking.date).sort();
    const lastDate = completedDates[completedDates.length - 1];
    return {
      id: row.id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      teamName: row.teamName,
      notes: row.notes,
      isActive: row.isActive,
      registeredAt: row.createdAt.toISOString(),
      segment: classifyCustomerSegment(
        {
          completedCount: completed.length,
          recentCompletedCount: recentCompleted.length,
          registeredAt: row.createdAt,
        },
        now,
      ),
      statistics: {
        completedBookings: completed.length,
        netPayments: row.bookings.reduce(
          (sum, booking) => sum + this.netPaid(booking),
          0,
        ),
        lastCompletedAt:
          lastDate !== undefined ? `${lastDate}T00:00:00.000Z` : null,
        noShows: row.bookings.filter((booking) => booking.status === "no-show")
          .length,
      },
      preferences: this.toPreferences(
        completed.length > 0 ? completed : row.bookings,
      ),
      bookings: row.bookings.map((booking) => this.toBooking(booking)),
      transactions: row.bookings.flatMap((booking) =>
        booking.transactions.map((transaction) =>
          this.toTransaction(transaction, booking.code),
        ),
      ),
    };
  }

  private toBooking(booking: BookingRow): CustomerBooking {
    const paid = this.netPaid(booking);
    return {
      id: booking.id,
      code: booking.code,
      date: booking.date,
      time: this.toTimeLabel(booking.sessions),
      field: booking.fieldUnit.name,
      status: booking.status as BookingStatus,
      total: booking.totalPrice,
      netPaid: paid,
      outstanding: Math.max(0, booking.totalPrice - paid),
    };
  }

  private toTransaction(
    transaction: TransactionRow,
    bookingCode: string,
  ): TransactionBase {
    return {
      id: transaction.id,
      receiptNumber: transaction.receiptNumber,
      bookingId: transaction.bookingId,
      bookingCode,
      createdAt: transaction.createdAt.toISOString(),
      type: transaction.type as TransactionBase["type"],
      status: transaction.status as TransactionBase["status"],
      amount: transaction.amount,
    };
  }
  private netPaid(booking: BookingRow): number {
    return booking.transactions
      .filter((transaction) => transaction.status !== "void")
      .filter(
        (transaction) =>
          transaction.type === "payment" ||
          // Backward-compat: booking lama bertipe "down-payment".
          transaction.type === "down-payment",
      )
      .reduce((sum, transaction) => sum + transaction.amount, 0);
  }

  private toPreferences(bookings: BookingRow[]): Customer["preferences"] {
    return {
      fieldType: this.mode(bookings.map((booking) => booking.fieldType.name)),
      fieldUnit: this.mode(bookings.map((booking) => booking.fieldUnit.name)),
      day: this.isoWeekdayMode(
        bookings.map((booking) => this.toIsoWeekday(booking.date)),
      ),
      time: this.mode(
        bookings.flatMap((booking) =>
          [...booking.sessions]
            .sort((a, b) => a.startTime.localeCompare(b.startTime))
            .slice(0, 1)
            .map((session) => session.startTime),
        ),
      ),
    };
  }

  private toTimeLabel(sessions: SessionRow[]): string {
    if (sessions.length === 0) return "-";
    const sorted = [...sessions].sort((a, b) =>
      a.startTime.localeCompare(b.startTime),
    );
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    if (!first || !last) return "-";
    return `${first.startTime}-${last.endTime}`;
  }

  private toIsoWeekday(date: string): Weekday {
    const day = new Date(`${date}T00:00:00Z`).getUTCDay();
    return (day === 0 ? 7 : day) as Weekday;
  }

  private isoWeekdayMode(days: Weekday[]): Weekday | null {
    const counts = new Map<Weekday, number>();
    let best: Weekday | null = null;
    let bestCount = 0;
    for (const day of days) {
      const count = (counts.get(day) ?? 0) + 1;
      counts.set(day, count);
      if (count > bestCount) {
        best = day;
        bestCount = count;
      }
    }
    return bestCount > 0 ? best : null;
  }

  private toDateMs(date: string): number {
    return new Date(`${date}T00:00:00Z`).getTime();
  }

  private mode(values: string[]): string {
    const counts = new Map<string, number>();
    let best = "";
    let bestCount = 0;
    for (const value of values) {
      if (!value) continue;
      const count = (counts.get(value) ?? 0) + 1;
      counts.set(value, count);
      if (count > bestCount) {
        best = value;
        bestCount = count;
      }
    }
    return best;
  }

  /** `0812…` → `812…` agar cocok dengan bentuk simpan `62…`. */
  private toPhoneSearchVariant(search: string): string {
    const digits = search.replace(/\D/g, "");
    if (digits.startsWith("0")) return digits.slice(1);
    return digits;
  }

  private async assertPhoneUnique(phone: string, excludeId?: string) {
    const found = await this.prisma.customer.findUnique({ where: { phone } });
    if (found && found.id !== excludeId) {
      throw this.phoneConflict();
    }
  }

  private rethrowIfPhoneConflict(error: unknown): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw this.phoneConflict();
    }
  }

  private phoneConflict(): ConflictException {
    return new ConflictException({
      code: "CUSTOMER_PHONE_CONFLICT",
      message: "Nomor telepon sudah dipakai pelanggan lain.",
    });
  }

  private async ensureExists(id: string) {
    const found = await this.prisma.customer.findUnique({ where: { id } });
    if (!found) {
      throw new NotFoundException({
        code: "CUSTOMER_NOT_FOUND",
        message: "Pelanggan tidak ditemukan.",
      });
    }
    return found;
  }
}
