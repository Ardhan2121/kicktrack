import type { Booking } from "@repo/contracts/bookings";

// Mock sementara (tanpa .parse agar tidak ikut rusak saat kontrak berubah).
// Hapus file ini saat modul bookings sudah di-wire ke API.
const bookings = ([
  {
    id: "BKG-26002",
    code: "BK-20261002-6002",
    customer: {
      id: "cus-garuda-muda",
      name: "Raka Pratama",
      phone: "+6281234567801",
      teamName: "Garuda Muda",
    },
    source: "whatsapp",
    fieldType: { id: "type-a", name: "Tipe A" },
    fieldUnit: { id: "unit-a1", name: "A1" },
    date: "2026-10-02",
    sessions: [
      { startTime: "15:00", endTime: "16:00", pricePerSession: 75_000 },
      { startTime: "16:00", endTime: "17:00", pricePerSession: 75_000 },
    ],
    status: "booked",
    totalPrice: 150_000,
    minimumDownPaymentPercent: 50,
    minimumDownPayment: 75_000,
    payments: [
      {
        id: "TRX-26002",
        receiptNumber: "KW-20261002-6002",
        amount: 100_000,
        status: "verified",
        createdAt: "2026-10-02T10:18:00+07:00",
      },
    ],
    history: [
      {
        id: "HIS-26002",
        title: "Booking dibuat",
        description: "Booking dan Payment awal berhasil dicatat.",
        actorName: "Dimas Kurniawan",
        createdAt: "2026-10-02T10:18:00+07:00",
      },
    ],
    createdBy: "Dimas Kurniawan",
    createdAt: "2026-10-02T10:18:00+07:00",
  },
  {
    id: "BKG-26003",
    code: "BK-20261003-6003",
    customer: {
      id: "cus-satria-selatan",
      name: "Dimas Saputra",
      phone: "+6281334509211",
      teamName: "Satria Selatan",
    },
    source: "walk-in",
    fieldType: { id: "type-a", name: "Tipe A" },
    fieldUnit: { id: "unit-a2", name: "A2" },
    date: "2026-10-03",
    sessions: [
      { startTime: "19:00", endTime: "20:00", pricePerSession: 100_000 },
      { startTime: "20:00", endTime: "21:00", pricePerSession: 100_000 },
    ],
    status: "booked",
    totalPrice: 200_000,
    minimumDownPaymentPercent: 50,
    minimumDownPayment: 100_000,
    payments: [
      {
        id: "TRX-26003",
        receiptNumber: "KW-20261003-6003",
        amount: 200_000,
        status: "verified",
        createdAt: "2026-10-03T09:05:00+07:00",
      },
    ],
    history: [
      {
        id: "HIS-26003",
        title: "Booking dibuat",
        description: "Booking dan pelunasan awal berhasil dicatat.",
        actorName: "Dimas Kurniawan",
        createdAt: "2026-10-03T09:05:00+07:00",
      },
    ],
    createdBy: "Dimas Kurniawan",
    createdAt: "2026-10-03T09:05:00+07:00",
  },
  {
    id: "BKG-26004",
    code: "BK-20261001-6004",
    customer: {
      id: "cus-garuda-muda",
      name: "Raka Pratama",
      phone: "+6281234567801",
      teamName: "Garuda Muda",
    },
    source: "phone",
    fieldType: { id: "type-b", name: "Tipe B" },
    fieldUnit: { id: "unit-b1", name: "B1" },
    date: "2026-10-01",
    sessions: [
      { startTime: "08:00", endTime: "09:00", pricePerSession: 50_000 },
    ],
    status: "completed",
    totalPrice: 50_000,
    minimumDownPaymentPercent: 50,
    minimumDownPayment: 25_000,
    payments: [
      {
        id: "TRX-26004",
        receiptNumber: "KW-20261001-6004",
        amount: 50_000,
        status: "verified",
        createdAt: "2026-10-01T07:30:00+07:00",
      },
    ],
    history: [
      {
        id: "HIS-26004",
        title: "Booking selesai",
        description: "Pelanggan menyelesaikan seluruh sesi.",
        actorName: "Sinta Maharani",
        createdAt: "2026-10-01T09:05:00+07:00",
      },
    ],
    createdBy: "Sinta Maharani",
    createdAt: "2026-10-01T07:30:00+07:00",
  },
  {
    id: "BKG-26005",
    code: "BK-20261002-6005",
    customer: {
      id: "cus-tunas-bangsa",
      name: "Fajar Nugroho",
      phone: "+6281245678901",
      teamName: "Tunas Bangsa",
    },
    source: "social-media",
    fieldType: { id: "type-a", name: "Tipe A" },
    fieldUnit: { id: "unit-a1", name: "A1" },
    date: "2026-10-02",
    sessions: [
      { startTime: "20:00", endTime: "21:00", pricePerSession: 100_000 },
      { startTime: "21:00", endTime: "22:00", pricePerSession: 100_000 },
    ],
    status: "checked-in",
    totalPrice: 200_000,
    minimumDownPaymentPercent: 50,
    minimumDownPayment: 100_000,
    payments: [
      {
        id: "TRX-26005",
        receiptNumber: "KW-20261002-6005",
        amount: 100_000,
        status: "verified",
        createdAt: "2026-10-02T18:40:00+07:00",
      },
    ],
    history: [
      {
        id: "HIS-26005",
        title: "Check-in",
        description: "Pelanggan hadir dan mulai menggunakan lapangan.",
        actorName: "Sinta Maharani",
        createdAt: "2026-10-02T20:02:00+07:00",
      },
    ],
    createdBy: "Sinta Maharani",
    createdAt: "2026-10-02T18:40:00+07:00",
  },
  {
    id: "BKG-26006",
    code: "BK-20261001-6006",
    customer: {
      id: "cus-satria-selatan",
      name: "Dimas Saputra",
      phone: "+6281334509211",
      teamName: "Satria Selatan",
    },
    source: "whatsapp",
    fieldType: { id: "type-b", name: "Tipe B" },
    fieldUnit: { id: "unit-b2", name: "B2" },
    date: "2026-10-01",
    sessions: [
      { startTime: "10:00", endTime: "11:00", pricePerSession: 50_000 },
    ],
    status: "no-show",
    totalPrice: 50_000,
    minimumDownPaymentPercent: 50,
    minimumDownPayment: 25_000,
    payments: [
      {
        id: "TRX-26006",
        receiptNumber: "KW-20260930-6006",
        amount: 25_000,
        status: "verified",
        createdAt: "2026-09-30T16:00:00+07:00",
      },
    ],
    history: [
      {
        id: "HIS-26006",
        title: "No-show",
        description: "Pelanggan tidak hadir sampai jadwal berakhir.",
        actorName: "Dimas Kurniawan",
        createdAt: "2026-10-01T11:05:00+07:00",
      },
    ],
    createdBy: "Dimas Kurniawan",
    createdAt: "2026-09-30T16:00:00+07:00",
  },
  {
    id: "BKG-26007",
    code: "BK-20261004-6007",
    customer: {
      id: "cus-tunas-bangsa",
      name: "Fajar Nugroho",
      phone: "+6281245678901",
      teamName: "Tunas Bangsa",
    },
    source: "whatsapp",
    fieldType: { id: "type-a", name: "Tipe A" },
    fieldUnit: { id: "unit-a1", name: "A1" },
    date: "2026-10-04",
    sessions: [
      { startTime: "15:00", endTime: "16:00", pricePerSession: 75_000 },
    ],
    status: "booked",
    totalPrice: 75_000,
    minimumDownPaymentPercent: 50,
    minimumDownPayment: 37_500,
    payments: [
      {
        id: "TRX-26007",
        receiptNumber: "KW-20261003-6007",
        amount: 40_000,
        status: "pending",
        createdAt: "2026-10-03T11:00:00+07:00",
      },
    ],
    history: [
      {
        id: "HIS-26007",
        title: "Booking dibuat",
        description: "Menunggu verifikasi Payment awal.",
        actorName: "Sinta Maharani",
        createdAt: "2026-10-03T11:00:00+07:00",
      },
    ],
    createdBy: "Sinta Maharani",
    createdAt: "2026-10-03T11:00:00+07:00",
  },
  {
    id: "BKG-26008",
    code: "BK-20261003-6008",
    customer: {
      id: "cus-garuda-muda",
      name: "Raka Pratama",
      phone: "+6281234567801",
      teamName: "Garuda Muda",
    },
    source: "walk-in",
    fieldType: { id: "type-a", name: "Tipe A" },
    fieldUnit: { id: "unit-a2", name: "A2" },
    date: "2026-10-03",
    sessions: [
      { startTime: "16:00", endTime: "17:00", pricePerSession: 75_000 },
      { startTime: "17:00", endTime: "18:00", pricePerSession: 75_000 },
    ],
    status: "booked",
    totalPrice: 150_000,
    minimumDownPaymentPercent: 50,
    minimumDownPayment: 75_000,
    payments: [
      {
        id: "TRX-26008",
        receiptNumber: "KW-20261003-6008",
        amount: 200_000,
        status: "verified",
        createdAt: "2026-10-03T08:20:00+07:00",
      },
    ],
    history: [
      {
        id: "HIS-26008",
        title: "Kelebihan pembayaran",
        description: "Pembayaran melebihi harga final, menunggu Refund.",
        actorName: "Dimas Kurniawan",
        createdAt: "2026-10-03T08:20:00+07:00",
      },
    ],
    createdBy: "Dimas Kurniawan",
    createdAt: "2026-10-03T08:20:00+07:00",
  },
  {
    id: "BKG-26009",
    code: "BK-20260930-6009",
    customer: {
      id: "cus-satria-selatan",
      name: "Dimas Saputra",
      phone: "+6281334509211",
      teamName: "Satria Selatan",
    },
    source: "other",
    fieldType: { id: "type-b", name: "Tipe B" },
    fieldUnit: { id: "unit-b1", name: "B1" },
    date: "2026-09-30",
    sessions: [
      { startTime: "19:00", endTime: "20:00", pricePerSession: 75_000 },
    ],
    status: "completed",
    totalPrice: 75_000,
    minimumDownPaymentPercent: 50,
    minimumDownPayment: 37_500,
    payments: [
      {
        id: "TRX-26009",
        receiptNumber: "KW-20260929-6009",
        amount: 75_000,
        status: "void",
        createdAt: "2026-09-29T15:00:00+07:00",
      },
    ],
    history: [
      {
        id: "HIS-26009",
        title: "Transaksi void",
        description: "Catatan Payment salah input di-void.",
        actorName: "Sinta Maharani",
        createdAt: "2026-09-29T16:00:00+07:00",
      },
    ],
    createdBy: "Sinta Maharani",
    createdAt: "2026-09-29T15:00:00+07:00",
  },
  {
    id: "BKG-26010",
    code: "BK-20261004-6010",
    customer: {
      id: "cus-tunas-bangsa",
      name: "Fajar Nugroho",
      phone: "+6281245678901",
      teamName: "Tunas Bangsa",
    },
    source: "phone",
    fieldType: { id: "type-a", name: "Tipe A" },
    fieldUnit: { id: "unit-a3", name: "A3" },
    date: "2026-10-04",
    sessions: [
      { startTime: "09:00", endTime: "10:00", pricePerSession: 50_000 },
      { startTime: "10:00", endTime: "11:00", pricePerSession: 50_000 },
      { startTime: "11:00", endTime: "12:00", pricePerSession: 50_000 },
    ],
    status: "booked",
    totalPrice: 150_000,
    minimumDownPaymentPercent: 50,
    minimumDownPayment: 75_000,
    payments: [
      {
        id: "TRX-26010",
        receiptNumber: "KW-20261003-6010",
        amount: 75_000,
        status: "verified",
        createdAt: "2026-10-03T13:45:00+07:00",
      },
    ],
    history: [
      {
        id: "HIS-26010",
        title: "Booking dibuat",
        description: "Booking multi-sesi dan DP minimal berhasil dicatat.",
        actorName: "Dimas Kurniawan",
        createdAt: "2026-10-03T13:45:00+07:00",
      },
    ],
    createdBy: "Dimas Kurniawan",
    createdAt: "2026-10-03T13:45:00+07:00",
  },
  {
    id: "BKG-26011",
    code: "BK-20260929-6011",
    customer: {
      id: "cus-garuda-muda",
      name: "Raka Pratama",
      phone: "+6281234567801",
      teamName: "Garuda Muda",
    },
    source: "whatsapp",
    fieldType: { id: "type-b", name: "Tipe B" },
    fieldUnit: { id: "unit-b2", name: "B2" },
    date: "2026-09-29",
    sessions: [
      { startTime: "16:00", endTime: "17:00", pricePerSession: 60_000 },
    ],
    status: "completed",
    totalPrice: 60_000,
    minimumDownPaymentPercent: 50,
    minimumDownPayment: 30_000,
    payments: [
      {
        id: "TRX-26011",
        receiptNumber: "KW-20260929-6011",
        amount: 60_000,
        status: "verified",
        createdAt: "2026-09-29T10:00:00+07:00",
      },
    ],
    history: [
      {
        id: "HIS-26011",
        title: "Booking selesai",
        description: "Pelanggan menyelesaikan sesi.",
        actorName: "Sinta Maharani",
        createdAt: "2026-09-29T17:05:00+07:00",
      },
    ],
    createdBy: "Sinta Maharani",
    createdAt: "2026-09-29T10:00:00+07:00",
  },
] as unknown as Booking[]);

export function getBookings(): Booking[] {
  return bookings.map((booking) => ({
    ...booking,
    customer: { ...booking.customer },
    fieldType: { ...booking.fieldType },
    fieldUnit: { ...booking.fieldUnit },
    sessions: booking.sessions.map((session) => ({ ...session })),
    payments: booking.payments.map((payment) => ({ ...payment })),
    history: booking.history.map((item) => ({ ...item })),
  }));
}

export function getBookingById(id: string): Booking | undefined {
  const booking = bookings.find((item) => item.id === id);
  if (!booking) return undefined;

  return {
    ...booking,
    customer: { ...booking.customer },
    fieldType: { ...booking.fieldType },
    fieldUnit: { ...booking.fieldUnit },
    sessions: booking.sessions.map((session) => ({ ...session })),
    payments: booking.payments.map((payment) => ({ ...payment })),
    history: booking.history.map((item) => ({ ...item })),
  };
}
