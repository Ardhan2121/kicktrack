export { cn } from "cn";

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatMonthShort(year: number, monthIndex: number): string {
  return new Intl.DateTimeFormat("id-ID", {
    month: "short",
  }).format(new Date(year, monthIndex, 1));
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}
