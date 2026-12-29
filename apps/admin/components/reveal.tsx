import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * Reveal berbasis CSS murni (tw-animate-css, pattern yang sama dengan halaman
 * login) — animasi mulai saat first paint, tanpa menunggu hydration.
 *
 * Stagger diatur manual lewat prop `delay` (detik, dipakai sebagai
 * animation-delay). Urutan yang dipakai dashboard:
 *
 *   header 0.05 → Ikhtisar 0.17 → (KPI 0.37 + 0.12 × i) →
 *   Jadwal 0.29 → Perlu Tindakan 0.41 → (2 card 0.61 / 0.73)
 */
export const REVEAL_CLASS =
  "animate-in fade-in slide-in-from-bottom-2.5 fill-mode-both duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none";

export type StaggerItemProps = ComponentProps<"div"> & {
  /** Jeda sebelum animasi mulai, dalam detik. */
  delay?: number;
};

/** Satu elemen yang tampil dengan fade + slide ke atas, tertunda sesuai `delay`. */
export function StaggerItem({
  className,
  delay = 0,
  style,
  ...props
}: StaggerItemProps) {
  return (
    <div
      className={cn(REVEAL_CLASS, className)}
      style={{ animationDelay: `${delay}s`, ...style }}
      {...props}
    />
  );
}
