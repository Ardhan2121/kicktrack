import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";

import { PrismaService } from "../prisma/prisma.service.js";
import { outstanding } from "./booking-money.js";
import { venueNowParts } from "./venue-clock.js";

const AUTO_NO_SHOW_REASON = "AUTO_NO_SHOW";
const AUTO_COMPLETE_REASON = "AUTO_COMPLETE";
const NO_SHOW_DESCRIPTION =
  "Tidak ada check-in sampai hari booking berakhir. DP hangus dan slot dilepas.";
const COMPLETE_DESCRIPTION =
  "Sesi sudah berakhir dan lunas. Booking diselesaikan otomatis karena lupa ditandai selesai.";

/**
 * Booking lunas yang lewat harinya tidak disentuh auto-release (kasus sisa
 * tagihan). Tanpa koreksi staf, gerbang tanggal membuatnya tak bisa ditandai
 * manual lagi, maka cron ini menyapunya: `booked` jadi `no-show` (absen, DP
 * hangus, slot dilepas) dan `checked-in` jadi `completed` (sesi dipertahankan).
 * Hanya menyentuh booking dengan tanggal sebelum hari ini supaya pelanggan
 * telat di hari booking sendiri masih sempat dicek-in staf.
 */
@Injectable()
export class BookingsAutoNoShowService {
  private readonly logger = new Logger(BookingsAutoNoShowService.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron("*/15 * * * *")
  async handleCron(): Promise<void> {
    const noShows = await this.noShowExpiredBookings();
    const completed = await this.completeExpiredCheckIns();
    const total = noShows + completed;
    if (total > 0) {
      this.logger.log(
        `Auto no-show ${noShows} dan auto-complete ${completed} booking.`,
      );
    }
  }

  async noShowExpiredBookings(): Promise<number> {
    const settings = await this.prisma.venueSettings.findFirst();
    const now = venueNowParts(settings?.timezone ?? "Asia/Jakarta");
    // Activity log butuh aktor berupa User: pakai owner pertama, nama "Sistem".
    const actor = await this.prisma.user.findFirst({
      where: { role: "owner", isActive: true },
      orderBy: { createdAt: "asc" },
    });
    if (!actor) return 0;

    const candidates = await this.prisma.booking.findMany({
      where: { status: "booked", date: { lt: now.date } },
      include: { transactions: { select: { amount: true, status: true } } },
    });

    let noShows = 0;
    for (const booking of candidates) {
      // Sisa tagihan adalah ranah auto-release (dibatalkan), bukan absen.
      if (outstanding(booking.totalPrice, booking.transactions) > 0) continue;
      await this.prisma.$transaction(async (tx) => {
        // Guard status mencegah dobel-absen kalau operator keburukan dulu.
        const updated = await tx.booking.updateMany({
          where: { id: booking.id, status: "booked" },
          data: { status: "no-show" },
        });
        if (updated.count === 0) return;
        await tx.bookingSession.deleteMany({
          where: { bookingId: booking.id },
        });
        await tx.activityLog.create({
          data: {
            bookingId: booking.id,
            title: "Ditandai absen otomatis",
            description: NO_SHOW_DESCRIPTION,
            reason: AUTO_NO_SHOW_REASON,
            beforeValue: { status: "booked" },
            afterValue: { status: "no-show" },
            actorId: actor.id,
            actorName: "Sistem",
          },
        });
        noShows += 1;
      });
    }
    return noShows;
  }

  async completeExpiredCheckIns(): Promise<number> {
    const settings = await this.prisma.venueSettings.findFirst();
    const now = venueNowParts(settings?.timezone ?? "Asia/Jakarta");
    const actor = await this.prisma.user.findFirst({
      where: { role: "owner", isActive: true },
      orderBy: { createdAt: "asc" },
    });
    if (!actor) return 0;

    const candidates = await this.prisma.booking.findMany({
      where: { status: "checked-in", date: { lt: now.date } },
      include: { transactions: { select: { amount: true, status: true } } },
    });

    let completed = 0;
    for (const booking of candidates) {
      // Complete mensyaratkan lunas; sisa tagihan diserahkan ke operator.
      if (outstanding(booking.totalPrice, booking.transactions) > 0) continue;
      await this.prisma.$transaction(async (tx) => {
        const updated = await tx.booking.updateMany({
          where: { id: booking.id, status: "checked-in" },
          data: { status: "completed" },
        });
        if (updated.count === 0) return;
        // Sesi dipertahankan: complete adalah kunjungan berhasil (riwayat utuh).
        await tx.activityLog.create({
          data: {
            bookingId: booking.id,
            title: "Diselesaikan otomatis",
            description: COMPLETE_DESCRIPTION,
            reason: AUTO_COMPLETE_REASON,
            beforeValue: { status: "checked-in" },
            afterValue: { status: "completed" },
            actorId: actor.id,
            actorName: "Sistem",
          },
        });
        completed += 1;
      });
    }
    return completed;
  }
}
