import type { UserRole } from "@repo/contracts/enums/user-role";

/**
 * Cerminan @Roles() backend — satu izin frontend = satu set endpoint
 * backend yang mengizinkan. Kalau backend berubah, cukup ubah baris
 * di sini; nav/page-guard/tombol otomatis ikut.
 *
 * Backend saat ini (diverifikasi dari controller @Roles):
 * - owner+employee: dashboard, schedule/availability, bookings (semua),
 *   transactions (list + addPayment), reports, customers (list/detail/
 *   create), fields (overview), venue-settings (read)
 * - owner only: customers update/status, employees (semua), field-types,
 *   field-units, pricing-rules, venue-settings update
 */
export type Permission =
  // operasional
  | "dashboard.view"
  | "schedule.view"
  | "bookings.manage"
  | "transactions.manage"
  | "reports.view"
  | "customers.view"
  | "customers.create"
  | "fields.read"
  | "venue-settings.read"
  // kelola (owner)
  | "customers.manage"
  | "employees.manage"
  | "field-types.manage"
  | "field-units.manage"
  | "pricing.manage"
  | "venue-settings.manage";

const OPERATIONAL_PERMISSIONS: readonly Permission[] = [
  "dashboard.view",
  "schedule.view",
  "bookings.manage",
  "transactions.manage",
  "reports.view",
  "customers.view",
  "customers.create",
  "fields.read",
  "venue-settings.read",
];

const OWNER_PERMISSIONS: readonly Permission[] = [
  ...OPERATIONAL_PERMISSIONS,
  "customers.manage",
  "employees.manage",
  "field-types.manage",
  "field-units.manage",
  "pricing.manage",
  "venue-settings.manage",
];

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  owner: OWNER_PERMISSIONS,
  employee: OPERATIONAL_PERMISSIONS,
};

export function can(user: { role: UserRole }, permission: Permission): boolean {
  return ROLE_PERMISSIONS[user.role].includes(permission);
}
