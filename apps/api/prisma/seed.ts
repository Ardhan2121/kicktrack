import "dotenv/config";

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
  }),
});

const operatingHours = [1, 2, 3, 4, 5, 6, 7].map((day) => ({
  day,
  isOpen: true,
  openTime: "08:00",
  closeTime: "22:00",
}));

async function main() {
  const email = process.env.SEED_OWNER_EMAIL ?? "owner@kicktrack.id";
  const name = process.env.SEED_OWNER_NAME ?? "Owner";
  const password = process.env.SEED_OWNER_PASSWORD ?? "changeme123";
  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS ?? 10);

  const existingOwner = await prisma.user.findUnique({ where: { email } });
  if (!existingOwner) {
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await bcrypt.hash(password, saltRounds),
        role: "owner",
      },
    });
    console.log(`Owner dibuat: ${email}`);
  } else {
    console.log(`Owner sudah ada: ${email}`);
  }

  const settings = await prisma.venueSettings.findFirst();
  if (!settings) {
    await prisma.venueSettings.create({
      data: {
        minDownPaymentPercent: 50,
        timezone: "Asia/Jakarta",
        operatingHours,
      },
    });
    console.log(
      "VenueSettings dibuat: minDP 50%, timezone Asia/Jakarta, buka 08:00-22:00 setiap hari",
    );
  } else {
    console.log("VenueSettings sudah ada");
  }

  const fieldCount = await prisma.fieldType.count();
  if (fieldCount === 0) {
    const fieldType = await prisma.fieldType.create({
      data: {
        name: "Lapangan Sintetis",
        units: {
          create: [{ name: "Lapangan 1" }],
        },
        pricing: {
          create: {
            days: [1, 2, 3, 4, 5, 6, 7],
            startTime: "08:00",
            endTime: "22:00",
            pricePerSession: 100000,
          },
        },
      },
    });
    console.log(
      `Data contoh dibuat: tipe "${fieldType.name}" + 1 unit + tarif Rp100.000/sesi (08:00-22:00, setiap hari)`,
    );
  } else {
    console.log("Tipe lapangan sudah ada, lewati data contoh");
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
