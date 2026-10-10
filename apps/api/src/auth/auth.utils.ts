import { createHash } from "node:crypto";

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function parseTtlToMs(ttl: string, fallbackMs: number): number {
  const match = /^(\d+)\s*([mhd])$/i.exec(ttl.trim());
  if (!match) return fallbackMs;
  const amount = Number(match[1]);
  const unit = (match[2] ?? "m").toLowerCase();
  const factor =
    unit === "m" ? 60_000 : unit === "h" ? 3_600_000 : 86_400_000;
  return amount * factor;
}
