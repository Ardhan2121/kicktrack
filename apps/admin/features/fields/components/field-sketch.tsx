/**
 * Sketsa line-art generic berbentuk lapangan: garis tepi, garis tengah,
 * lingkaran tengah, dan dua kotak penalti. Monokrom via currentColor
 * supaya warna primary tetap sebagai aksen saja.
 */
export function FieldSketch() {
  return (
    <svg
      viewBox="0 0 64 40"
      aria-hidden
      className="h-full w-full text-muted-foreground/70 stroke-current [stroke-width:1.5] [vector-effect:non-scaling-stroke]"
      fill="none"
    >
      <rect x="2" y="2" width="60" height="36" rx="2" />
      <line x1="32" y1="2" x2="32" y2="38" />
      <circle cx="32" cy="20" r="6" />
      <rect x="2" y="12" width="8" height="16" />
      <rect x="54" y="12" width="8" height="16" />
    </svg>
  );
}
