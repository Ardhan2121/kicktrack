import type { PrismaService } from "../prisma/prisma.service.js";
import { venueNowParts } from "./venue-clock.js";

/**
 * Konteks eksekusi cron otomatis: jam venue saat ini dan aktor sistem
 * untuk activity log. Activity log butuh aktor berupa User: pakai owner
 * pertama, nama "Sistem".
 */
export async function loadCronContext(prisma: PrismaService) {
  const settings = await prisma.venueSettings.findFirst();
  const now = venueNowParts(settings?.timezone ?? "Asia/Jakarta");
  const actor = await prisma.user.findFirst({
    where: { role: "owner", isActive: true },
    orderBy: { createdAt: "asc" },
  });
  if (!actor) return null;
  return { now, actor };
}
