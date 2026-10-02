import { bookingsSchema, type Booking } from "@repo/contracts/bookings";

const bookings = bookingsSchema.parse([
  {
    id: "BKG-26002",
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
]);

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
