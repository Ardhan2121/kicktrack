import "dotenv/config";

import { fakerID_ID } from "@faker-js/faker";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

import {
  askDemoSeedOptions,
  resolveDemoSeedOptions,
  type CustomerSegmentKind,
  type DemoSeedOptions,
} from "./seed-demo-options.js";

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

const EMPLOYEE_COUNT = 50;
const SEED_FAKER_SEED = Number(process.env.SEED_FAKER_SEED ?? 20261112);

const legacyEmployeeEmails = [
  "andi.wijaya@kicktrack.id",
  "rina.marlina@kicktrack.id",
  "fajar.nugroho@kicktrack.id",
  "sari.indah@kicktrack.id",
  "dedi.kurniawan@kicktrack.id",
  "agus.setiawan@kicktrack.id",
  "bella.anjani@kicktrack.id",
  "cahyo.purnomo@kicktrack.id",
  "dinda.ayu@kicktrack.id",
  "eko.prasetyo@kicktrack.id",
  "fani.rahmawati@kicktrack.id",
  "galih.pratama@kicktrack.id",
  "hana.safitri@kicktrack.id",
  "indra.permana@kicktrack.id",
  "joko.purnomo@kicktrack.id",
  "kartika.dewi@kicktrack.id",
  "lukman.hakim@kicktrack.id",
  "mega.wati@kicktrack.id",
  "nanda.pratama@kicktrack.id",
  "oscar.maulana@kicktrack.id",
  "putra.wijaya@kicktrack.id",
  "qori.ramadhani@kicktrack.id",
  "ratna.sari@kicktrack.id",
  "sigit.nugroho@kicktrack.id",
  "tania.putri@kicktrack.id",
  "ujang.solihin@kicktrack.id",
  "vera.lestari@kicktrack.id",
  "wahid.hasyim@kicktrack.id",
  "yuni.astuti@kicktrack.id",
  "zaki.mubarak@kicktrack.id",
  "adi.saputra@kicktrack.id",
  "bunga.melati@kicktrack.id",
  "candra.kirana@kicktrack.id",
  "dian.puspita@kicktrack.id",
  "eka.kurnia@kicktrack.id",
  "fajar.sidiq@kicktrack.id",
  "gita.permata@kicktrack.id",
  "hendra.wijaya@kicktrack.id",
  "intan.maharani@kicktrack.id",
  "joni.iskandar@kicktrack.id",
  "kiki.amalia@kicktrack.id",
  "lina.marlina@kicktrack.id",
  "miko.saputra@kicktrack.id",
  "nur.aini@kicktrack.id",
  "oki.setiana@kicktrack.id",
  "prima.yudha@kicktrack.id",
  "rani.oktaviani@kicktrack.id",
  "surya.dharma@kicktrack.id",
  "tika.wulandari@kicktrack.id",
  "yusuf.maulana@kicktrack.id",
];

const fieldTypes = [
  {
    name: "Padel Indoor",
    basePrice: 200000,
    units: ["Padel Indoor 1", "Padel Indoor 2", "Padel Indoor 3"],
  },
  {
    name: "Padel Outdoor",
    basePrice: 150000,
    units: ["Padel Outdoor 1", "Padel Outdoor 2", "Padel Outdoor 3"],
  },
  {
    name: "Padel Premium",
    basePrice: 250000,
    units: ["Padel Premium 1", "Padel Premium 2"],
  },
];

const VENUE_TIMEZONE = "Asia/Jakarta";
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ".");
}

function seededFaker(offset: number, index: number) {
  fakerID_ID.seed(SEED_FAKER_SEED + offset + index);
  return fakerID_ID;
}

function fakePersonName(offset: number, index: number): string {
  const faker = seededFaker(offset, index);
  return `${faker.person.firstName()} ${faker.person.lastName()}`;
}

function fakeTeamName(index: number): string {
  const faker = seededFaker(200_000, index);
  const prefix = faker.helpers.arrayElement(["Komunitas", "Tim", "Klub"]);
  return `${prefix} Padel ${faker.location.city()}`;
}

const employeeSeeds = Array.from({ length: EMPLOYEE_COUNT }, (_, index) => ({
  name: fakePersonName(100_000, index),
  email: `karyawan.${index + 1}@kicktrack.id`,
}));

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function toVenueDate(value: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: VENUE_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(value);
}

function todayVenueDate(): string {
  return toVenueDate(new Date());
}

function addDays(date: string, delta: number): string {
  const base = new Date(`${date}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() + delta);
  return base.toISOString().slice(0, 10);
}

function isoWeekday(date: string): number {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day === 0 ? 7 : day;
}

function atJakarta(date: string, time: string): Date {
  return new Date(`${date}T${time}:00+07:00`);
}

function compactDate(date: string): string {
  return date.replaceAll("-", "");
}

function codeSuffix(sequence: number): string {
  let value = sequence;
  let output = "";
  for (let index = 0; index < 4; index += 1) {
    output = CODE_ALPHABET[value % CODE_ALPHABET.length]! + output;
    value = Math.floor(value / CODE_ALPHABET.length);
  }
  return output;
}

function parseTime(value: string): number {
  const [hours = 0, minutes = 0] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function formatTime(minutes: number): string {
  return `${pad2(Math.floor(minutes / 60))}:${pad2(minutes % 60)}`;
}

interface CustomerArchetype {
  kind: CustomerSegmentKind;
  registeredDaysAgo: number;
  completedTarget: number;
  recentTarget: number;
  note: string;
}

function buildCustomerArchetypes(
  segments: DemoSeedOptions["segments"],
): CustomerArchetype[] {
  const total = Object.values(segments).reduce((sum, value) => sum + value, 0);
  if (total < 1) {
    throw new Error("Minimal harus ada 1 pelanggan seed.");
  }

  const archetypes: CustomerArchetype[] = [];
  for (const kind of [
    "loyal",
    "active",
    "new",
    "passive",
    "inactive",
  ] satisfies CustomerSegmentKind[]) {
    for (let slot = 0; slot < segments[kind]; slot += 1) {
      const index = archetypes.length;
      if (kind === "loyal") {
        archetypes.push({
          kind,
          registeredDaysAgo: 150 + index * 15,
          completedTarget: 6 + (index % 3),
          recentTarget: 2,
          note: "Pelanggan royal: rutin booking dan sering main di jam prime time.",
        });
        continue;
      }
      if (kind === "active") {
        archetypes.push({
          kind,
          registeredDaysAgo: 60 + slot * 9,
          completedTarget: 2 + (slot % 3),
          recentTarget: 1,
          note: "Pelanggan aktif, rutin bermain setiap bulan.",
        });
        continue;
      }
      if (kind === "new") {
        archetypes.push({
          kind,
          registeredDaysAgo: 5 + slot * 2,
          completedTarget: slot % 2,
          recentTarget: slot % 2,
          note: "Pelanggan baru, pertama kali mencoba lapangan padel.",
        });
        continue;
      }
      if (kind === "passive") {
        archetypes.push({
          kind,
          registeredDaysAgo: 210 + slot * 14,
          completedTarget: 3 + (slot % 3),
          recentTarget: 0,
          note: "Sudah lama tidak bermain, terakhir booking beberapa bulan lalu.",
        });
        continue;
      }
      archetypes.push({
        kind,
        registeredDaysAgo: 90 + index * 4,
        completedTarget: 0,
        recentTarget: 0,
        note: "Pelanggan nonaktif karena jarang mengonfirmasi jadwal.",
      });
    }
  }
  return archetypes;
}

interface SeedCustomer {
  id: string;
  name: string;
  index: number;
  plan: CustomerArchetype;
}

interface SeedActor {
  id: string;
  name: string;
}

interface SeedPlan {
  customer: SeedCustomer;
  date: string;
  status: "booked" | "checked-in" | "completed" | "no-show" | "cancelled";
  sessions: number;
  source: string;
  payment: "full" | "dp-settlement" | "installment" | "dp-only";
  voidExtra: boolean;
}

const PREFERRED_HOURS = [8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20];
const BOOKING_SOURCES = [
  "whatsapp",
  "phone",
  "social-media",
  "walk-in",
  "other",
];

async function seedBookingsAndTransactions({
  today,
  owner,
  seedCustomers,
  options,
}: {
  today: string;
  owner: SeedActor;
  seedCustomers: SeedCustomer[];
  options: DemoSeedOptions;
}): Promise<void> {
  if (options.resetMode === "seed" && seedCustomers.length > 0) {
    const currentIds = seedCustomers.map((customer) => customer.id);
    const currentIdSet = new Set(currentIds);
    const seedLikeCustomers = await prisma.customer.findMany({
      where: {
        phone: { startsWith: "62812" },
        email: { endsWith: "@mail.com" },
      },
      select: { id: true, phone: true },
    });
    const staleIds = seedLikeCustomers
      .filter(
        (customer) =>
          /^62812\d{8}$/.test(customer.phone) && !currentIdSet.has(customer.id),
      )
      .map((customer) => customer.id);
    const allSeedIds = [...new Set([...currentIds, ...staleIds])];

    const deletedBookings = await prisma.booking.deleteMany({
      where: { customerId: { in: allSeedIds } },
    });
    const deletedCustomers = await prisma.customer.deleteMany({
      where: { id: { in: staleIds } },
    });
    console.log(
      `Reset data demo: ${deletedBookings.count} booking dan ${deletedCustomers.count} pelanggan seed lama dihapus.`,
    );
  }

  const existingBookings = await prisma.booking.count();
  if (existingBookings > 0) {
    console.log(
      options.resetMode === "seed"
        ? `Booking lain yang bukan milik pelanggan seed tetap dipertahankan (${existingBookings}).`
        : `Booking lama dipertahankan (${existingBookings}); seed menambah data yang belum ada.`,
    );
  }

  const settings = await prisma.venueSettings.findFirst();
  const minDpPercent = settings?.minDownPaymentPercent ?? 50;

  const staff = await prisma.user.findMany({
    where: {
      role: "employee",
      email: { in: employeeSeeds.map((employee) => employee.email) },
    },
    orderBy: { email: "asc" },
  });
  const actors: SeedActor[] = (staff.length > 0 ? staff : [owner]).map(
    (user) => ({ id: user.id, name: user.name }),
  );

  const types = await prisma.fieldType.findMany({
    where: { name: { in: fieldTypes.map((type) => type.name) } },
    include: {
      units: { where: { isActive: true }, orderBy: { name: "asc" } },
    },
    orderBy: { name: "asc" },
  });
  if (types.length === 0) {
    console.log("Tidak ada tipe lapangan; seed booking dilewati.");
    return;
  }

  const pricing = await prisma.pricingSlot.findMany();
  const priceByKey = new Map(
    pricing.map((slot) => [
      `${slot.fieldTypeId}|${slot.day}|${slot.startTime}`,
      slot.pricePerSession,
    ]),
  );

  const existingSessions = await prisma.bookingSession.findMany({
    select: { fieldUnitId: true, date: true, startTime: true },
  });
  const takenSlots = new Set(
    existingSessions.map(
      (session) =>
        `${session.fieldUnitId}|${session.date}|${session.startTime}`,
    ),
  );

  type SeedType = (typeof types)[number];
  interface Allocated {
    type: SeedType;
    unitId: string;
    startTime: string;
    endTime: string;
    totalPrice: number;
    sessions: Array<{
      startTime: string;
      endTime: string;
      pricePerSession: number;
    }>;
  }

  function allocate(
    date: string,
    sessionCount: number,
    seed: number,
    reserve: boolean,
  ): Allocated | null {
    const weekday = isoWeekday(date);
    const maxAttempts = types.length * 4 * PREFERRED_HOURS.length;
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const type = types[(seed + attempt) % types.length]!;
      if (type.units.length === 0) continue;
      const unit =
        type.units[
          (seed + Math.floor(attempt / types.length)) % type.units.length
        ]!;
      const hour =
        PREFERRED_HOURS[(seed * 3 + attempt) % PREFERRED_HOURS.length]!;
      if (hour + sessionCount > 22) continue;

      const sessions: Allocated["sessions"] = [];
      let usable = true;
      for (let index = 0; index < sessionCount; index += 1) {
        const startTime = formatTime((hour + index) * 60);
        const price = priceByKey.get(`${type.id}|${weekday}|${startTime}`);
        if (price === undefined) {
          usable = false;
          break;
        }
        const key = `${unit.id}|${date}|${startTime}`;
        if (reserve && takenSlots.has(key)) {
          usable = false;
          break;
        }
        sessions.push({
          startTime,
          endTime: formatTime((hour + index + 1) * 60),
          pricePerSession: price,
        });
      }
      if (!usable || sessions.length !== sessionCount) continue;

      if (reserve) {
        for (const session of sessions) {
          takenSlots.add(`${unit.id}|${date}|${session.startTime}`);
        }
      }
      return {
        type,
        unitId: unit.id,
        startTime: sessions[0]!.startTime,
        endTime: sessions.at(-1)!.endTime,
        totalPrice: sessions.reduce(
          (total, session) => total + session.pricePerSession,
          0,
        ),
        sessions,
      };
    }
    return null;
  }

  const plans: SeedPlan[] = [];
  const { operations, historyDays, futureDays } = options;
  const activeCustomers = seedCustomers.filter(
    (customer) => customer.plan.kind !== "inactive",
  );

  for (const customer of activeCustomers) {
    const { plan, index } = customer;
    const source = BOOKING_SOURCES[index % BOOKING_SOURCES.length]!;
    const sessionCount = 1 + (index % 3);
    const payment: SeedPlan["payment"] =
      index % 4 === 0
        ? "installment"
        : index % 2 === 0
          ? "dp-settlement"
          : "full";

    const recentCount = Math.min(plan.recentTarget, plan.completedTarget);
    for (let offset = 0; offset < recentCount; offset += 1) {
      const daysAgo =
        plan.kind === "loyal"
          ? 3 + ((index * 5 + offset * 7) % 22)
          : 5 + ((index * 3 + offset * 9) % 24);
      plans.push({
        customer,
        date: addDays(today, -Math.min(daysAgo, plan.registeredDaysAgo - 1)),
        status: "completed",
        sessions: sessionCount,
        source,
        payment,
        voidExtra: (index + offset) % 7 === 0,
      });
    }

    const olderCount = plan.completedTarget - recentCount;
    for (let offset = 0; offset < olderCount; offset += 1) {
      const maxOlder = Math.min(
        historyDays,
        Math.max(32, plan.registeredDaysAgo - 3),
      );
      const spread = Math.max(1, maxOlder - 31);
      const daysAgo = 31 + ((index * 7 + offset * 11) % spread);
      plans.push({
        customer,
        date: addDays(today, -daysAgo),
        status: "completed",
        sessions: sessionCount,
        source: BOOKING_SOURCES[(index + offset) % BOOKING_SOURCES.length]!,
        payment,
        voidExtra: (index + offset) % 9 === 0,
      });
    }
  }

  const operasionalCustomers = activeCustomers.filter((customer) =>
    ["loyal", "active", "passive"].includes(customer.plan.kind),
  );
  const operationalTotal =
    operations.noShow +
    operations.cancelled +
    operations.upcoming +
    operations.today;
  if (operationalTotal > 0 && operasionalCustomers.length === 0) {
    console.log(
      "Tidak ada pelanggan loyal/aktif/pasif; booking operasional dan booking baru dilewati.",
    );
  } else if (operationalTotal > 0) {
    const pickCustomer = (seed: number): SeedCustomer =>
      operasionalCustomers[seed % operasionalCustomers.length]!;

    for (let index = 0; index < operations.noShow; index += 1) {
      plans.push({
        customer: pickCustomer(index * 3 + 1),
        date: addDays(
          today,
          -(8 + ((index * 7) % Math.max(1, historyDays - 8))),
        ),
        status: "no-show",
        sessions: 1 + (index % 2),
        source: BOOKING_SOURCES[index % BOOKING_SOURCES.length]!,
        payment: "dp-only",
        voidExtra: false,
      });
    }

    for (let index = 0; index < operations.cancelled; index += 1) {
      plans.push({
        customer: pickCustomer(index * 5 + 2),
        date: addDays(
          today,
          -(5 + ((index * 9) % Math.max(1, historyDays - 5))),
        ),
        status: "cancelled",
        sessions: 1 + (index % 2),
        source: BOOKING_SOURCES[(index + 2) % BOOKING_SOURCES.length]!,
        payment: "dp-only",
        voidExtra: index % 3 === 0,
      });
    }

    for (let index = 0; index < operations.upcoming; index += 1) {
      plans.push({
        customer: pickCustomer(index * 4 + 7),
        date: addDays(today, 1 + (index % futureDays)),
        status: "booked",
        sessions: 1 + (index % 3),
        source: BOOKING_SOURCES[index % BOOKING_SOURCES.length]!,
        payment: index % 2 === 0 ? "full" : "dp-only",
        voidExtra: false,
      });
    }

    const checkedInCount = Math.ceil(operations.today / 2);
    for (let index = 0; index < operations.today; index += 1) {
      plans.push({
        customer: pickCustomer(index * 2 + 4),
        date: today,
        status: index < checkedInCount ? "checked-in" : "booked",
        sessions: 1 + (index % 2),
        source: BOOKING_SOURCES[(index + 1) % BOOKING_SOURCES.length]!,
        payment: index < checkedInCount ? "full" : "dp-only",
        voidExtra: false,
      });
    }
  }

  let bookingSequence = 0;
  let receiptSequence = 0;
  let bookingsCreated = 0;
  let plansSkipped = 0;
  const statusCounts: Record<string, number> = {};
  let transactionCount = 0;

  for (const plan of plans) {
    const sequence = bookingSequence;
    bookingSequence += 1;
    const code = `BK-${compactDate(plan.date)}-${codeSuffix(sequence)}`;
    const duplicate = await prisma.booking.findUnique({
      where: { code },
      select: { id: true },
    });
    if (duplicate) continue;

    const released = plan.status === "no-show" || plan.status === "cancelled";
    const allocated = allocate(plan.date, plan.sessions, sequence, !released);
    if (!allocated) {
      plansSkipped += 1;
      continue;
    }

    const creator = actors[sequence % actors.length]!;
    const daysBefore = 1 + (sequence % 12);
    const createdHour = 9 + (sequence % 9);
    // Booking masa depan dibuat beberapa hari ke belakang, bukan di masa depan.
    const createdAt = atJakarta(
      plan.date > today
        ? addDays(today, -(2 + (sequence % 6)))
        : addDays(plan.date, -daysBefore),
      `${pad2(createdHour)}:00`,
    );
    const minimumDownPayment = Math.ceil(
      (allocated.totalPrice * minDpPercent) / 100,
    );
    const matchAt = atJakarta(plan.date, "08:15");
    const remainder = allocated.totalPrice - minimumDownPayment;

    const payments: Array<{
      amount: number;
      at: Date;
      status: "verified" | "void";
      voidReason?: string;
    }> = [];

    if (plan.payment === "full") {
      payments.push({
        amount: allocated.totalPrice,
        at: createdAt,
        status: "verified",
      });
    } else {
      payments.push({
        amount: minimumDownPayment,
        at: createdAt,
        status: "verified",
      });
      if (plan.payment === "dp-settlement" && remainder > 0) {
        payments.push({ amount: remainder, at: matchAt, status: "verified" });
      }
      if (plan.payment === "installment" && remainder > 0) {
        const mid = Math.floor(remainder / 2);
        const last = remainder - mid;
        if (mid > 0) {
          payments.push({
            amount: mid,
            at: new Date(createdAt.getTime() + 2 * 60 * 60 * 1000),
            status: "verified",
          });
        }
        if (last > 0) {
          payments.push({ amount: last, at: matchAt, status: "verified" });
        }
      }
    }

    if (plan.voidExtra) {
      payments.push({
        amount: minimumDownPayment,
        at: new Date(matchAt.getTime() + 2 * 60 * 60 * 1000),
        status: "void",
        voidReason: "Pembayaran ganda, dana dikembalikan ke pelanggan.",
      });
    }

    const transactionRows = payments.map((payment) => {
      receiptSequence += 1;
      const receiptDate = compactDate(toVenueDate(payment.at));
      const verified = payment.status === "verified";
      return {
        receiptNumber: `KW-${receiptDate}-${codeSuffix(receiptSequence)}`,
        type: "payment",
        status: payment.status,
        amount: payment.amount,
        createdById: creator.id,
        verifiedById: verified ? creator.id : null,
        verifiedAt: verified ? payment.at : null,
        voidedById: verified ? null : owner.id,
        voidedAt: verified
          ? null
          : new Date(payment.at.getTime() + 30 * 60 * 1000),
        voidReason: payment.voidReason ?? "",
        createdAt: payment.at,
      };
    });
    transactionCount += transactionRows.length;

    const activities: Array<{
      title: string;
      description: string;
      reason?: string;
      beforeValue?: Record<string, string | number>;
      afterValue?: Record<string, string | number>;
      actorId: string;
      actorName: string;
      createdAt: Date;
    }> = [
      {
        title: "Booking dibuat",
        description: `Dibuat via ${plan.source}, DP awal Rp${minimumDownPayment}.`,
        afterValue: { status: "booked" },
        actorId: creator.id,
        actorName: creator.name,
        createdAt,
      },
    ];

    let runningPaid = 0;
    let firstVerified = true;
    for (const payment of payments) {
      if (payment.status !== "verified") continue;
      runningPaid += payment.amount;
      if (firstVerified) {
        firstVerified = false;
        continue;
      }
      activities.push({
        title: `Bayar Rp${payment.amount}`,
        description: `Pembayaran Rp${payment.amount} diterima.`,
        beforeValue: { paid: runningPaid - payment.amount },
        afterValue: { paid: runningPaid },
        actorId: creator.id,
        actorName: creator.name,
        createdAt: payment.at,
      });
    }

    if (plan.status === "checked-in" || plan.status === "completed") {
      activities.push({
        title: "Status → checked-in",
        description: "Pelanggan hadir dan sesi dimulai.",
        beforeValue: { status: "booked" },
        afterValue: { status: "checked-in" },
        actorId: creator.id,
        actorName: creator.name,
        createdAt: atJakarta(plan.date, allocated.startTime),
      });
    }
    if (plan.status === "completed") {
      activities.push({
        title: "Status → completed",
        description: "Sesi selesai dan pembayaran lunas.",
        beforeValue: { status: "checked-in" },
        afterValue: { status: "completed" },
        actorId: creator.id,
        actorName: creator.name,
        createdAt: atJakarta(plan.date, allocated.endTime),
      });
    }
    if (plan.status === "no-show") {
      activities.push({
        title: "Ditandai absen",
        description:
          "Tidak ada check-in sampai hari booking berakhir. DP hangus dan slot dilepas.",
        reason: "AUTO_NO_SHOW",
        beforeValue: { status: "booked" },
        afterValue: { status: "no-show" },
        actorId: owner.id,
        actorName: "Sistem",
        createdAt: atJakarta(plan.date, "22:00"),
      });
    }
    if (plan.status === "cancelled") {
      activities.push({
        title: "Dibatalkan",
        description: "Booking dibatalkan. DP hangus dan slot dilepas.",
        beforeValue: { status: "booked" },
        afterValue: { status: "cancelled" },
        actorId: owner.id,
        actorName: "Sistem",
        createdAt: atJakarta(plan.date, "07:30"),
      });
    }

    await prisma.booking.create({
      data: {
        code,
        customerId: plan.customer.id,
        source: plan.source,
        fieldTypeId: allocated.type.id,
        fieldUnitId: allocated.unitId,
        date: plan.date,
        startTime: allocated.startTime,
        endTime: allocated.endTime,
        status: plan.status,
        totalPrice: allocated.totalPrice,
        minimumDownPaymentPercent: minDpPercent,
        minimumDownPayment,
        createdById: creator.id,
        createdAt,
        ...(released
          ? {}
          : {
              sessions: {
                create: allocated.sessions.map((session) => ({
                  fieldUnitId: allocated.unitId,
                  date: plan.date,
                  startTime: session.startTime,
                  endTime: session.endTime,
                  pricePerSession: session.pricePerSession,
                })),
              },
            }),
        transactions: { create: transactionRows },
        activities: { create: activities },
      },
    });

    statusCounts[plan.status] = (statusCounts[plan.status] ?? 0) + 1;
    bookingsCreated += 1;
  }

  const segmentSummary = ["loyal", "active", "new", "passive", "inactive"]
    .map(
      (kind) =>
        `${kind}: ${seedCustomers.filter((customer) => customer.plan.kind === kind).length}`,
    )
    .join(", ");
  console.log(
    `Booking: ${bookingsCreated} dibuat (${Object.entries(statusCounts)
      .map(([status, count]) => `${status} ${count}`)
      .join(", ")}); transaksi: ${transactionCount}`,
  );
  if (plansSkipped > 0) {
    console.log(`Booking dilewati karena slot tidak tersedia: ${plansSkipped}`);
  }
  console.log(`Segmen pelanggan: ${segmentSummary}`);
}

async function main() {
  const ownerEmail = process.env.SEED_OWNER_EMAIL ?? "owner@kicktrack.id";
  const ownerName = process.env.SEED_OWNER_NAME ?? "Owner";
  const ownerPassword = process.env.SEED_OWNER_PASSWORD ?? "changeme123";
  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS ?? 10);

  const existingOwner = await prisma.user.findUnique({
    where: { email: ownerEmail },
  });
  const owner =
    existingOwner ??
    (await prisma.user.create({
      data: {
        name: ownerName,
        email: ownerEmail,
        passwordHash: await bcrypt.hash(ownerPassword, saltRounds),
        role: "owner",
      },
    }));
  if (existingOwner) {
    console.log(`Owner sudah ada: ${ownerEmail}`);
  } else {
    console.log(`Owner dibuat: ${ownerEmail}`);
  }

  let employeesCreated = 0;
  let employeesUpdated = 0;
  let employeesUnchanged = 0;
  const claimedEmployeeIds = new Set<string>();
  for (const [index, employee] of employeeSeeds.entries()) {
    const legacyEmail = legacyEmployeeEmails[index];
    const existingByStableEmail = await prisma.user.findUnique({
      where: { email: employee.email },
    });
    const existingByLegacyEmail = legacyEmail
      ? await prisma.user.findUnique({ where: { email: legacyEmail } })
      : null;
    const existing =
      existingByStableEmail ??
      existingByLegacyEmail ??
      (await prisma.user.findFirst({
        where: {
          role: "employee",
          email: { endsWith: "@kicktrack.id" },
          id: { notIn: [...claimedEmployeeIds] },
        },
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      }));

    if (existing) {
      claimedEmployeeIds.add(existing.id);
      if (
        existing.name !== employee.name ||
        existing.email !== employee.email
      ) {
        await prisma.user.update({
          where: { id: existing.id },
          data: { name: employee.name, email: employee.email },
        });
        employeesUpdated += 1;
      } else {
        employeesUnchanged += 1;
      }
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
    `Karyawan: ${employeeSeeds.length} total (${employeesCreated} dibuat, ${employeesUpdated} diperbarui, ${employeesUnchanged} tetap)`,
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

  const notesPool = [
    "Pelanggan setia, sering booking akhir pekan.",
    "Preferensi lapangan padel indoor.",
    "Tim padel kantor, rutin main malam.",
    "Booking untuk latihan rutin.",
    "",
  ];

  const today = todayVenueDate();
  const demoOptions =
    process.env.SEED_DEMO === "0"
      ? null
      : (resolveDemoSeedOptions() ?? (await askDemoSeedOptions()));

  if (!demoOptions) {
    console.log(
      "SEED_DEMO=0: pembuatan pelanggan, booking, dan transaksi demo dilewati.",
    );
    return;
  }

  const customerArchetypes = buildCustomerArchetypes(demoOptions.segments);
  let customersCreated = 0;
  let customersSkipped = 0;
  const seedCustomers: Array<{
    id: string;
    name: string;
    index: number;
    plan: CustomerArchetype;
  }> = [];

  for (let index = 0; index < customerArchetypes.length; index += 1) {
    const fullName = fakePersonName(0, index);
    const suffix = String(10000000 + index).slice(-8);
    const phone = `62812${suffix}`;
    const email = `${slug(fullName)}.${index + 1}@mail.com`;
    const plan = customerArchetypes[index]!;
    const registeredAt = atJakarta(
      addDays(today, -plan.registeredDaysAgo),
      "10:00",
    );
    const profile = {
      name: fullName,
      email,
      teamName: fakeTeamName(index),
      notes: index % 4 === 0 ? notesPool[index % notesPool.length] : plan.note,
      createdAt: registeredAt,
      isActive: plan.kind !== "inactive",
    };

    const existing = await prisma.customer.findUnique({ where: { phone } });
    if (existing) {
      await prisma.customer.update({ where: { phone }, data: profile });
      customersSkipped += 1;
      seedCustomers.push({
        id: existing.id,
        name: fullName,
        index,
        plan,
      });
      continue;
    }

    const created = await prisma.customer.create({
      data: { phone, ...profile },
    });
    customersCreated += 1;
    seedCustomers.push({
      id: created.id,
      name: fullName,
      index,
      plan,
    });
  }
  console.log(
    `Pelanggan: ${customersCreated} dibuat, ${customersSkipped} disesuaikan`,
  );

  await seedBookingsAndTransactions({
    today,
    owner,
    seedCustomers,
    options: demoOptions,
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
