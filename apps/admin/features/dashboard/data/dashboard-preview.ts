// PREVIEW ONLY: hardcoded, belum colok kontrak/backend.
// Basis: Jumat, 2 Oktober 2026.

export const TODAY_LABEL = "Jumat, 2 Oktober 2026";

export const TODAY_KPI = {
  bookingCount: 18,
  upcomingCount: 7,
  bersih: "Rp3,85jt",
  tagihan: "Rp650rb",
  tagihanCount: 4,
} as const;

export type TodayBooking = {
  time: string;
  field: string;
  customer: string;
  detail: string;
  payment: string;
  status: string;
};
export const TODAY_BOOKINGS: readonly TodayBooking[] = [
  { time: "08.00-10.00", field: "A1", customer: "Garuda Muda", detail: "2 sesi · Tipe A", payment: "Lunas", status: "Masuk" },
  { time: "10.00-11.00", field: "B1", customer: "Falcon FC", detail: "1 sesi · Tipe B", payment: "DP 50%", status: "Dijadwalkan" },
  { time: "13.00-15.00", field: "A2", customer: "Satria Selatan", detail: "2 sesi · Tipe A", payment: "Lunas", status: "Dijadwalkan" },
  { time: "19.00-21.00", field: "A1", customer: "Orion United", detail: "2 sesi · Tipe A", payment: "Sisa Rp200rb", status: "Dijadwalkan" },
] as const;
