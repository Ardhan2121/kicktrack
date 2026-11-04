import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";

import { PrismaService } from "../prisma/prisma.service.js";
import { outstanding } from "./booking-money.js";
import { venueNowParts } from "./venue-clock.js";

const AUTO_RELEASE_REASON = "AUTO_RELEASE";
const RELEASE_DESCRIPTION =
  "Tidak dilunasi sampai sesi berakhir. DP terhangus dan slot dilepas.";

/**
 * Booking `booked` yang sesinya sudah semua lewat dan masih ada sisa tagihan
 * dibatalkan otomatis: DP hangus, slot dilepas. Booking lunas tidak disentuh
 * (operator yang menandai check-in/no-show).
 */
@Injectable()
export class BookingsAutoReleaseService {
  private readonly logger = new Logger(BookingsAutoReleaseService.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron("*/15 * * * *")
  async handleCron(): Promise<void> {
    const released = await this.releaseExpiredBookings();
    if (released > 0) {
      this.logger.log(`Auto-release ${released} booking.`);
    }
  }

  async releaseExpiredBookings(): Promise<number> {
    const settings = await this.prisma.venueSettings.findFirst();
    const now = venueNowParts(settings?.timezone ?? "Asia/Jakarta");
    // Activity log butuh aktor berupa User: pakai owner pertama, nama "Sistem".
    const actor = await this.prisma.user.findFirst({
      where: { role: "owner", isActive: true },
      orderBy: { createdAt: "asc" },
    });
    if (!actor) return 0;

    const candidates = await this.prisma.booking.findMany({
      where: {
        status: "booked",
        OR: [
          { date: { lt: now.date } },
          { date: now.date, endTime: { lte: now.time } },
        ],
      },
      include: { transactions: { select: { amount: true, status: true } } },
    });

    let released = 0;
    for (const booking of candidates) {
      if (outstanding(booking.totalPrice, booking.transactions) <= 0) continue;
      await this.prisma.$transaction(async (tx) => {
        // Guard status mencegah dobel-cancel kalau operator keburukan dulu.
        const updated = await tx.booking.updateMany({
          where: { id: booking.id, status: "booked" },
          data: { status: "cancelled" },
        });
        if (updated.count === 0) return;
        await tx.bookingSession.deleteMany({
          where: { bookingId: booking.id },
        });
        await tx.activityLog.create({
          data: {
            bookingId: booking.id,
            title: "Dibatalkan otomatis",
            description: RELEASE_DESCRIPTION,
            reason: AUTO_RELEASE_REASON,
            beforeValue: { status: "booked" },
            afterValue: { status: "cancelled" },
            actorId: actor.id,
            actorName: "Sistem",
          },
        });
        released += 1;
      });
    }
    return released;
  }
}
