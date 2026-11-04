import { describe, expect, it, vi } from "vitest";

import type { PrismaService } from "../prisma/prisma.service.js";
import { TransactionsService } from "./transactions.service.js";

function bookingRow(status: string) {
  return {
    id: "b1",
    code: "BK-20261105-A1B2",
    status,
    totalPrice: 220000,
    transactions: [{ amount: 110000, status: "verified" }],
    customer: { id: "c1", name: "Budi", teamName: "" },
  };
}

function mockPrisma(row: Record<string, unknown>) {
  return {
    booking: { findUnique: vi.fn().mockResolvedValue(row) },
  } as unknown as PrismaService & Record<string, ReturnType<typeof vi.fn>>;
}

function codeOf(error: unknown) {
  return (error as { getResponse(): { code?: string } }).getResponse().code;
}

describe("TransactionsService.addPayment", () => {
  it.each(["completed", "no-show", "cancelled"])(
    "booking %s ditolak → INVALID_STATUS_TRANSITION",
    async (status) => {
      const prisma = mockPrisma(bookingRow(status));
      const service = new TransactionsService(prisma);

      const error = await service
        .addPayment("b1", 50000, "u1", "Kasir")
        .catch((e) => e);

      expect(codeOf(error)).toBe("INVALID_STATUS_TRANSITION");
    },
  );
});
