import { z } from "zod";

export const timeSchema = z.iso.time({ precision: -1 });

export const timeWithMessageSchema = z.iso.time({
  precision: -1,
  message: "Format jam tidak valid, gunakan HH:MM.",
});

export const onTheHourTimeSchema = timeWithMessageSchema.refine(
  (value) => value.endsWith(":00"),
  { message: "Jam harus menggunakan menit 00." },
);
