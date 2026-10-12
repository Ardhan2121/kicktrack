import {
  scheduleDataSchema,
  type ScheduleEntry,
} from "@repo/contracts/schedule";

const scheduleSeed = scheduleDataSchema.parse({
  entries: [
    {
      id: "SCH-2401",
      code: "BK-20261002-A1B2",
      fieldTypeId: "type-a",
      fieldUnitId: "unit-a1",
      date: "2026-10-02",
      startTime: "15:00",
      endTime: "17:00",
      customerName: "Budi Santoso",
      status: "booked",
      totalPrice: 150000,
    },
    {
      id: "SCH-2402",
      code: "BK-20261002-C3D4",
      fieldTypeId: "type-a",
      fieldUnitId: "unit-a2",
      date: "2026-10-02",
      startTime: "16:00",
      endTime: "18:00",
      customerName: "Andi Pratama",
      status: "checked-in",
      totalPrice: 150000,
    },
    {
      id: "SCH-2403",
      code: "BK-20261002-E5F6",
      fieldTypeId: "type-b",
      fieldUnitId: "unit-b1",
      date: "2026-10-02",
      startTime: "13:00",
      endTime: "15:00",
      customerName: "Fajar Nugroho",
      status: "completed",
      totalPrice: 140000,
    },
    {
      id: "SCH-2404",
      code: "BK-20261002-G7H8",
      fieldTypeId: "type-b",
      fieldUnitId: "unit-b2",
      date: "2026-10-02",
      startTime: "19:00",
      endTime: "21:00",
      customerName: "Rina Amelia",
      status: "booked",
      totalPrice: 140000,
    },
    {
      id: "SCH-2405",
      code: "BK-20261002-J9K1",
      fieldTypeId: "type-a",
      fieldUnitId: "unit-a1",
      date: "2026-10-02",
      startTime: "19:00",
      endTime: "20:00",
      customerName: "Sinta Dewi",
      status: "booked",
      totalPrice: 90000,
    },
  ],
});

export function getScheduleEntries(date: string): ScheduleEntry[] {
  const templateEntries = scheduleSeed.entries.filter(
    (entry) => entry.date === "2026-10-02",
  );

  return templateEntries.map((entry) => ({ ...entry, date }));
}
