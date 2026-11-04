import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Transaction } from "@repo/contracts/transactions";
import { Prisma } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service.js";
import { netPaid, outstanding } from "../bookings/booking-money.js";
import { newReceiptNumber, todayIsoDate } from "../bookings/booking-code.js";

interface TransactionRow {
  id: string;
  receiptNumber: string;
  bookingId: string;
  createdAt: Date;
  type: string;
  status: string;
  amount: number;
  booking: {
    code: string;
    customer: { id: string; name: string; teamName: string };
  };
}

const MAX_RECEIPT_ATTEMPTS = 5;

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<Transaction[]> {
    const rows = await this.prisma.transaction.findMany({
      include: {
        booking: {
          select: {
            code: true,
            customer: { select: { id: true, name: true, teamName: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((row) => this.toTransaction(row as TransactionRow));
  }

  async addPayment(
    bookingId: string,
    amount: number,
    actorId: string,
    actorName: string,
  ): Promise<Transaction> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        transactions: true,
        customer: { select: { id: true, name: true, teamName: true } },
      },
    });
    if (!booking) {
      throw new NotFoundException({
        code: "BOOKING_NOT_FOUND",
        message: "Booking tidak ditemukan.",
      });
    }
    if (
      booking.status === "completed" ||
      booking.status === "no-show" ||
      booking.status === "cancelled"
    ) {
      throw new BadRequestException({
        code: "INVALID_STATUS_TRANSITION",
        message: "Booking sudah selesai atau dibatalkan, tidak bisa tambah bayar.",
      });
    }
    const sisa = outstanding(booking.totalPrice, booking.transactions);
    if (sisa <= 0) {
      throw new BadRequestException({
        code: "PAYMENT_EXCEEDS_TOTAL",
        message: "Booking sudah lunas.",
      });
    }
    if (amount > sisa) {
      throw new BadRequestException({
        code: "PAYMENT_EXCEEDS_TOTAL",
        message: `Nominal maksimal ${sisa}.`,
      });
    }
    const paid = netPaid(booking.transactions);
    for (let attempt = 1; ; attempt += 1) {
      try {
        const created = await this.prisma.$transaction(async (tx) => {
          const payment = await tx.transaction.create({
            data: {
              receiptNumber: newReceiptNumber(todayIsoDate()),
              bookingId,
              type: "payment",
              status: "verified",
              amount,
              createdById: actorId,
              verifiedById: actorId,
              verifiedAt: new Date(),
            },
            include: {
              booking: {
                select: {
                  code: true,
                  customer: {
                    select: { id: true, name: true, teamName: true },
                  },
                },
              },
            },
          });
          await tx.activityLog.create({
            data: {
              bookingId,
              title: `Bayar Rp${amount}`,
              description: `Pelunasan Rp${amount}, sisa Rp${sisa - amount}.`,
              beforeValue: { paid },
              afterValue: { paid: paid + amount },
              actorId,
              actorName,
            },
          });
          return payment;
        });
        return this.toTransaction(created as TransactionRow);
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002" &&
          attempt < MAX_RECEIPT_ATTEMPTS
        ) {
          continue;
        }
        throw error;
      }
    }
  }

  private toTransaction(row: TransactionRow): Transaction {
    return {
      id: row.id,
      receiptNumber: row.receiptNumber,
      bookingId: row.bookingId,
      bookingCode: row.booking.code,
      createdAt: row.createdAt.toISOString(),
      type: row.type as Transaction["type"],
      status: row.status as Transaction["status"],
      amount: row.amount,
      customer: {
        id: row.booking.customer.id,
        name: row.booking.customer.name,
        teamName: row.booking.customer.teamName,
      },
    };
  }
}
