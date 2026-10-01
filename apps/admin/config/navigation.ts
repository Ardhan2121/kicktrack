import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BookOpen,
  Building2,
  CalendarDays,
  CircleDollarSign,
  CreditCard,
  History,
  LayoutDashboard,
  Map,
  UserCog,
  Users,
} from "lucide-react";

export interface NavigationItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export interface NavigationGroup {
  label: string;
  items: readonly NavigationItem[];
}

export const navigationGroups: readonly NavigationGroup[] = [
  {
    label: "Operasional",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { title: "Jadwal", href: "/schedule", icon: CalendarDays },
      { title: "Booking", href: "/bookings", icon: BookOpen },
      { title: "Pelanggan", href: "/customers", icon: Users },
      { title: "Transaksi", href: "/transactions", icon: CreditCard },
    ],
  },
  {
    label: "Analitik",
    items: [
      { title: "Laporan", href: "/reports", icon: BarChart3 },
      { title: "Riwayat Aktivitas", href: "/activity", icon: History },
    ],
  },
  {
    label: "Sistem",
    items: [
      { title: "Venue", href: "/settings/venue", icon: Building2 },
      { title: "Lapangan", href: "/settings/fields", icon: Map },
      { title: "Tarif", href: "/settings/pricing", icon: CircleDollarSign },
      { title: "Karyawan", href: "/settings/employees", icon: UserCog },
    ],
  },
];

export function getNavigationItem(pathname: string) {
  return navigationGroups
    .flatMap((group) => group.items)
    .find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    );
}
