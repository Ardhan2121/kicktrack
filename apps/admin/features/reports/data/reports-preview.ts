// PREVIEW ONLY: hardcoded, belum colok kontrak/backend.
// Angka tren dalam juta Rupiah biar tooltip/chart pakai numerik.

export const PRESETS = ["Hari ini", "7 hari", "30 hari", "Bulan ini"] as const;
export type Preset = (typeof PRESETS)[number];

export const KILAS = {
  nilaiBooking: "Rp12,4jt",
  payment: "Rp9,8jt",
  bersih: "Rp9,8jt",
  tagihan: "Rp3,05jt",
} as const;
export type Kilas = typeof KILAS;

export type BookingTrendPoint = { tanggal: string; nilai: number };
export const BOOKING_TREND: readonly BookingTrendPoint[] = [
  { tanggal: "3 Sep", nilai: 0.5 },
  { tanggal: "6 Sep", nilai: 0.8 },
  { tanggal: "9 Sep", nilai: 0.7 },
  { tanggal: "12 Sep", nilai: 1.0 },
  { tanggal: "15 Sep", nilai: 0.9 },
  { tanggal: "18 Sep", nilai: 1.2 },
  { tanggal: "21 Sep", nilai: 1.0 },
  { tanggal: "24 Sep", nilai: 1.3 },
  { tanggal: "27 Sep", nilai: 1.1 },
  { tanggal: "30 Sep", nilai: 1.4 },
  { tanggal: "1 Okt", nilai: 1.3 },
  { tanggal: "2 Okt", nilai: 1.2 },
] as const;

export type PaymentTrendPoint = { tanggal: string; bersih: number };
export const PAYMENT_TREND: readonly PaymentTrendPoint[] = [
  { tanggal: "3 Sep", bersih: 0.5 },
  { tanggal: "6 Sep", bersih: 0.6 },
  { tanggal: "9 Sep", bersih: 0.7 },
  { tanggal: "12 Sep", bersih: 0.6 },
  { tanggal: "15 Sep", bersih: 0.8 },
  { tanggal: "18 Sep", bersih: 0.7 },
  { tanggal: "21 Sep", bersih: 0.9 },
  { tanggal: "24 Sep", bersih: 0.8 },
  { tanggal: "27 Sep", bersih: 1.0 },
  { tanggal: "30 Sep", bersih: 0.9 },
  { tanggal: "1 Okt", bersih: 1.0 },
  { tanggal: "2 Okt", bersih: 0.85 },
] as const;

export type FieldRow = {
  unit: string;
  tipe: string;
  booking: number;
  sesi: string;
  ok: number;
  revenue: string;
};
export const FIELD_ROWS: readonly FieldRow[] = [
  {
    unit: "A1",
    tipe: "Tipe A",
    booking: 22,
    sesi: "34 sesi",
    ok: 82,
    revenue: "Rp4,1jt",
  },
  {
    unit: "A2",
    tipe: "Tipe A",
    booking: 18,
    sesi: "29 sesi",
    ok: 70,
    revenue: "Rp3,4jt",
  },
  {
    unit: "A3",
    tipe: "Tipe A",
    booking: 12,
    sesi: "21 sesi",
    ok: 51,
    revenue: "Rp2,2jt",
  },
  {
    unit: "B1",
    tipe: "Tipe B",
    booking: 9,
    sesi: "16 sesi",
    ok: 44,
    revenue: "Rp1,5jt",
  },
  {
    unit: "B2",
    tipe: "Tipe B",
    booking: 6,
    sesi: "11 sesi",
    ok: 31,
    revenue: "Rp950rb",
  },
] as const;

export type Segment = {
  key: string;
  name: string;
  count: number;
  share: string;
  fill: string;
};
export const SEGMENTS: readonly Segment[] = [
  {
    key: "baru",
    name: "Baru",
    count: 18,
    share: "30%",
    fill: "var(--chart-1)",
  },
  {
    key: "aktif",
    name: "Aktif",
    count: 24,
    share: "40%",
    fill: "var(--chart-2)",
  },
  {
    key: "loyal",
    name: "Loyal",
    count: 11,
    share: "18%",
    fill: "var(--chart-4)",
  },
  {
    key: "pasif",
    name: "Pasif",
    count: 7,
    share: "12%",
    fill: "var(--chart-3)",
  },
] as const;
export const SEGMENT_TOTAL = 60;

export const REPEAT = {
  count: 35,
  note: "pelanggan ≥2 booking selesai",
} as const;

export type TopCustomer = { name: string; detail: string; tag: string };
export const TOP_CUSTOMERS: readonly TopCustomer[] = [
  { name: "Garuda Muda", detail: "12 selesai · favorit A1", tag: "Loyal" },
  { name: "Satria Selatan", detail: "6 selesai · favorit A2", tag: "Loyal" },
  { name: "Orion United", detail: "4 selesai · favorit B1", tag: "Aktif" },
] as const;

export type TagihanRow = {
  id: string;
  customer: string;
  jadwal: string;
  sisa: string;
};
export const TAGIHAN_ROWS: readonly TagihanRow[] = [
  {
    id: "BK-1042",
    customer: "Falcon FC",
    jadwal: "Besok 10.00",
    sisa: "Rp100rb",
  },
  {
    id: "BK-1045",
    customer: "Orion United",
    jadwal: "Besok 19.00",
    sisa: "Rp200rb",
  },
  {
    id: "BK-1051",
    customer: "Satria Selatan",
    jadwal: "Jumat 13.00",
    sisa: "Rp150rb",
  },
] as const;
