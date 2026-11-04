import { CountingNumber } from "@repo/ui/components/counting-number";

/** Angka rupiah yang menghitung naik (pemisah ribuan gaya id-ID). */
export function CountingMoney({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <span className={className}>
      Rp
      <CountingNumber value={value} grouping locale="id-ID" duration={1200} />
    </span>
  );
}
