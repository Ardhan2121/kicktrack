import { confirm, number } from "@inquirer/prompts";

export type CustomerSegmentKind =
  "loyal" | "active" | "new" | "passive" | "inactive";

export interface DemoSeedOptions {
  resetMode: "seed" | "append";
  segments: Record<CustomerSegmentKind, number>;
  operations: {
    noShow: number;
    cancelled: number;
    upcoming: number;
    today: number;
  };
  historyDays: number;
  futureDays: number;
}

export const DEFAULT_DEMO_SEED_OPTIONS: DemoSeedOptions = {
  resetMode: "seed",
  segments: {
    loyal: 6,
    active: 10,
    new: 8,
    passive: 10,
    inactive: 6,
  },
  operations: {
    noShow: 8,
    cancelled: 6,
    upcoming: 12,
    today: 4,
  },
  historyDays: 210,
  futureDays: 14,
};

const segmentOrder: Array<{
  key: CustomerSegmentKind;
  label: string;
}> = [
  { key: "loyal", label: "Pelanggan loyal (rutin, completed >= 5)" },
  { key: "active", label: "Pelanggan aktif (completed 2-4)" },
  { key: "new", label: "Pelanggan baru" },
  { key: "passive", label: "Pelanggan pasif (lama tidak main)" },
  { key: "inactive", label: "Pelanggan nonaktif" },
];

async function askNumber(config: {
  message: string;
  default: number;
  min: number;
  max?: number;
}): Promise<number> {
  const value = await number({
    message: config.message,
    default: config.default,
    min: config.min,
    ...(config.max === undefined ? {} : { max: config.max }),
    required: true,
  });
  return value ?? config.default;
}

export async function askDemoSeedOptions(
  defaults: DemoSeedOptions = DEFAULT_DEMO_SEED_OPTIONS,
): Promise<DemoSeedOptions> {
  if (!process.stdin.isTTY) {
    throw new Error(
      "Seed interaktif membutuhkan terminal TTY. Jalankan dengan -- --yes untuk memakai default, atau set SEED_DEMO=0 untuk melewati data demo.",
    );
  }

  console.log(
    "\nKonfigurasi data demo. Jumlah pelanggan bebas; nama tambahan dibuat otomatis.",
  );

  let segments: Record<CustomerSegmentKind, number>;
  while (true) {
    const next = { ...defaults.segments };
    for (const item of segmentOrder) {
      next[item.key] = await askNumber({
        message: `${item.label}`,
        default: next[item.key],
        min: 0,
      });
    }
    const total = Object.values(next).reduce((sum, value) => sum + value, 0);
    if (total > 0) {
      segments = next;
      break;
    }
    console.log("Minimal harus ada 1 pelanggan seed. Silakan isi ulang.");
  }

  const noShow = await askNumber({
    message: "Booking no-show",
    default: defaults.operations.noShow,
    min: 0,
    max: 50,
  });
  const cancelled = await askNumber({
    message: "Booking cancelled",
    default: defaults.operations.cancelled,
    min: 0,
    max: 50,
  });
  const upcoming = await askNumber({
    message: "Booking upcoming (masa depan)",
    default: defaults.operations.upcoming,
    min: 0,
    max: 100,
  });
  const today = await askNumber({
    message: "Booking hari ini (checked-in + booked)",
    default: defaults.operations.today,
    min: 0,
    max: 20,
  });
  const historyDays = await askNumber({
    message: "Rentang histori booking (hari ke belakang)",
    default: defaults.historyDays,
    min: 60,
    max: 365,
  });
  const futureDays = await askNumber({
    message: "Rentang booking masa depan (hari ke depan)",
    default: defaults.futureDays,
    min: 7,
    max: 60,
  });
  const reset = await confirm({
    message:
      "Hapus booking/transaksi pelanggan seed yang lama lalu buat ulang?",
    default: defaults.resetMode === "seed",
  });

  return {
    resetMode: reset ? "seed" : "append",
    segments,
    operations: { noShow, cancelled, upcoming, today },
    historyDays,
    futureDays,
  };
}

export function resolveDemoSeedOptions(
  argv: string[] = process.argv.slice(2),
): DemoSeedOptions | null {
  if (process.env.SEED_DEMO === "0") {
    return null;
  }
  if (!argv.includes("--yes")) {
    return null;
  }
  return {
    ...DEFAULT_DEMO_SEED_OPTIONS,
    resetMode: process.env.SEED_RESET === "append" ? "append" : "seed",
  };
}
