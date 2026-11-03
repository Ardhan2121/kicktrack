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

const employeeSeeds = [
  { name: "Andi Wijaya", email: "andi.wijaya@kicktrack.id" },
  { name: "Rina Marlina", email: "rina.marlina@kicktrack.id" },
  { name: "Fajar Nugroho", email: "fajar.nugroho@kicktrack.id" },
  { name: "Sari Indah", email: "sari.indah@kicktrack.id" },
  { name: "Dedi Kurniawan", email: "dedi.kurniawan@kicktrack.id" },
];

const customerNames = [
  "Aditya Pratama",
  "Budi Santoso",
  "Citra Lestari",
  "Dewi Anggraeni",
  "Eko Saputra",
  "Fitri Handayani",
  "Gilang Ramadhan",
  "Hesti Wulandari",
  "Irfan Hakim",
  "Joko Susilo",
  "Kartika Sari",
  "Lutfi Ahmad",
  "Maya Sari",
  "Novi Andriani",
  "Oka Mahendra",
  "Putri Rahmawati",
  "Qori Amalia",
  "Rizky Fadillah",
  "Siti Nurhaliza",
  "Teguh Wicaksono",
  "Umi Kalsum",
  "Vina Oktaviani",
  "Wahyu Nugroho",
  "Xavier Pratama",
  "Yoga Pratama",
  "Zahra Amelia",
  "Agus Salim",
  "Bunga Citra",
  "Cahyo Wibowo",
  "Dian Permata",
];

const fieldTypes = [
  {
    name: "Lapangan Sintetis",
    basePrice: 120000,
    units: ["Lapangan 1", "Lapangan 2"],
  },
  {
    name: "Lapangan Futsal",
    basePrice: 100000,
    units: ["Futsal A", "Futsal B"],
  },
  {
    name: "Lapangan Badminton",
    basePrice: 80000,
    units: ["Badminton 1", "Badminton 2", "Badminton 3"],
  },
];

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ".");
}

async function main() {
  const ownerEmail = process.env.SEED_OWNER_EMAIL ?? "owner@kicktrack.id";
  const ownerName = process.env.SEED_OWNER_NAME ?? "Owner";
  const ownerPassword = process.env.SEED_OWNER_PASSWORD ?? "changeme123";
  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS ?? 10);

  const existingOwner = await prisma.user.findUnique({
    where: { email: ownerEmail },
  });
  if (!existingOwner) {
    await prisma.user.create({
      data: {
        name: ownerName,
        email: ownerEmail,
        passwordHash: await bcrypt.hash(ownerPassword, saltRounds),
        role: "owner",
      },
    });
    console.log(`Owner dibuat: ${ownerEmail}`);
  } else {
    console.log(`Owner sudah ada: ${ownerEmail}`);
  }

  let employeesCreated = 0;
  let employeesSkipped = 0;
  for (const employee of employeeSeeds) {
    const existing = await prisma.user.findUnique({
      where: { email: employee.email },
    });
    if (existing) {
      employeesSkipped += 1;
      continue;
    }
    await prisma.user.create({
      data: {
        name: employee.name,
        email: employee.email,
        passwordHash: await bcrypt.hash("changeme123", saltRounds),
        role: "employee",
      },
    });
    employeesCreated += 1;
  }
  console.log(
    `Karyawan: ${employeesCreated} dibuat, ${employeesSkipped} dilewati`,
  );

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

  const storedSettings = await prisma.venueSettings.findFirst();
  const hours = Array.isArray(storedSettings?.operatingHours)
    ? (storedSettings?.operatingHours as Array<{
        day: number;
        isOpen: boolean;
        openTime: string;
        closeTime: string;
      }>)
    : operatingHours;

  let typesCreated = 0;
  let unitsCreated = 0;
  const typeByName = new Map<string, { id: string; basePrice: number }>();

  for (const type of fieldTypes) {
    let fieldType = await prisma.fieldType.findFirst({
      where: { name: type.name },
    });
    if (!fieldType) {
      fieldType = await prisma.fieldType.create({ data: { name: type.name } });
      typesCreated += 1;
    }
    typeByName.set(type.name, { id: fieldType.id, basePrice: type.basePrice });

    for (const unitName of type.units) {
      const existingUnit = await prisma.fieldUnit.findFirst({
        where: { fieldTypeId: fieldType.id, name: unitName },
      });
      if (!existingUnit) {
        await prisma.fieldUnit.create({
          data: { name: unitName, fieldTypeId: fieldType.id },
        });
        unitsCreated += 1;
      }
    }
  }
  console.log(
    `Tipe lapangan: ${typesCreated} dibuat; unit: ${unitsCreated} dibuat`,
  );

  let slotCount = 0;
  for (const type of fieldTypes) {
    const typeInfo = typeByName.get(type.name);
    if (!typeInfo) continue;

    const slots: Array<{
      fieldTypeId: string;
      day: number;
      startTime: string;
      pricePerSession: number;
    }> = [];

    for (const hour of hours.filter((item) => item.isOpen)) {
      const startHour = Number(hour.openTime.slice(0, 2));
      const endHour = Number(hour.closeTime.slice(0, 2));
      const isWeekend = hour.day === 6 || hour.day === 7;

      for (let current = startHour; current < endHour; current += 1) {
        const isPeak = current >= 17;
        let price = type.basePrice;
        if (isPeak) {
          price += type.basePrice >= 120000 ? 30000 : 20000;
        }
        if (isWeekend) {
          price += 20000;
        }

        slots.push({
          fieldTypeId: typeInfo.id,
          day: hour.day,
          startTime: `${String(current).padStart(2, "0")}:00`,
          pricePerSession: price,
        });
      }
    }

    for (const slot of slots) {
      await prisma.pricingSlot.upsert({
        where: {
          fieldTypeId_day_startTime: {
            fieldTypeId: slot.fieldTypeId,
            day: slot.day,
            startTime: slot.startTime,
          },
        },
        update: { pricePerSession: slot.pricePerSession },
        create: slot,
      });
      slotCount += 1;
    }
  }
  console.log(`Grid tarif disinkronkan: ${slotCount} slot`);

  const teamNames = [
    "Tim Garuda",
    "FC Nusantara",
    "Persija Fans",
    "Badminton Club",
    "Futsal Mania",
  ];
  const notesPool = [
    "Pelanggan setia, sering booking akhir pekan.",
    "Preferensi lapangan sintetis.",
    "Tim futsal kantor.",
    "Booking untuk latihan rutin.",
    "",
  ];

  let customersCreated = 0;
  let customersSkipped = 0;
  for (let index = 0; index < customerNames.length; index += 1) {
    const fullName = customerNames[index]!;
    const [firstName = "", lastName = ""] = fullName.split(" ");
    const suffix = String(10000000 + index).slice(-8);
    const phone = `62812${suffix}`;
    const email = `${slug(firstName)}.${slug(lastName || "customer")}@mail.com`;

    const existing = await prisma.customer.findUnique({ where: { phone } });
    if (existing) {
      customersSkipped += 1;
      continue;
    }

    await prisma.customer.create({
      data: {
        name: fullName,
        phone,
        email,
        teamName: teamNames[index % teamNames.length],
        notes: notesPool[index % notesPool.length],
      },
    });
    customersCreated += 1;
  }
  console.log(
    `Pelanggan: ${customersCreated} dibuat, ${customersSkipped} dilewati`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
