export const EMPLOYEE_STATUS_LABELS = {
  active: "Aktif",
  inactive: "Nonaktif",
} as const;

export const EMPLOYEE_STATUS_OPTIONS = [
  { label: "Aktif", value: "active" },
  { label: "Nonaktif", value: "inactive" },
] as const;

export const EMPLOYEE_TABLE_COLUMN_LABELS = {
  employee: "Karyawan",
  createdAt: "Tanggal dibuat",
  status: "Status",
} as const;
