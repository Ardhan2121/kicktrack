import { Injectable } from "@nestjs/common";
import type { Transaction } from "@repo/contracts/transactions";

import { PrismaService } from "../prisma/prisma.service.js";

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
