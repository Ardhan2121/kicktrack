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

import type { Permission } from "@/config/authorization";

export interface NavigationItem {
  title: string;
  href: string;
  icon: LucideIcon;
  permission?: Permission;
}

export interface NavigationGroup {
  label: string;
  items: readonly NavigationItem[];
}

export const navigationGroups: readonly NavigationGroup[] = [
  {
    label: "Operasional",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        permission: "dashboard.view",
      },
      {
        title: "Jadwal",
        href: "/schedule",
        icon: CalendarDays,
        permission: "schedule.view",
      },
      {
        title: "Booking",
        href: "/bookings",
        icon: BookOpen,
        permission: "bookings.manage",
      },
      {
        title: "Pelanggan",
        href: "/customers",
        icon: Users,
        permission: "customers.view",
      },
      {
        title: "Transaksi",
        href: "/transactions",
        icon: CreditCard,
        permission: "transactions.manage",
      },
    ],
  },
  {
    label: "Analitik",
    items: [
      {
        title: "Laporan",
        href: "/reports",
        icon: BarChart3,
        permission: "reports.view",
      },
    ],
  },
  {
    label: "Sistem",
    items: [
      {
        title: "Venue",
        href: "/settings/venue",
        icon: Building2,
        permission: "venue-settings.manage",
      },
      {
        title: "Lapangan",
        href: "/settings/fields",
        icon: Map,
        permission: "field-types.manage",
      },
      {
        title: "Tarif",
        href: "/settings/pricing",
        icon: CircleDollarSign,
        permission: "pricing.manage",
      },
      {
        title: "Karyawan",
        href: "/settings/employees",
        icon: UserCog,
        permission: "employees.manage",
      },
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
