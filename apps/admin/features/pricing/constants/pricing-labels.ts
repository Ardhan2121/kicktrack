export const PRICING_STATUS_LABELS = {
  active: "Aktif",
  inactive: "Nonaktif",
} as const;

export const PRICING_STATUS_FILTER_OPTIONS = [
  { label: "Semua status", value: "all" },
  { label: "Aktif", value: "active" },
  { label: "Nonaktif", value: "inactive" },
] as const;
