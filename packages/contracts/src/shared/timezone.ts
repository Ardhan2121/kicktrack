import { z } from "zod";

export const timezoneSchema = z
  .string()
  .min(1, "Zona waktu wajib diisi.")
  .refine(
    (value) => {
      try {
        new Intl.DateTimeFormat("id-ID", { timeZone: value });
        return true;
      } catch {
        return false;
      }
    },
    { message: "Zona waktu tidak dikenal." },
  );

export type Timezone = z.infer<typeof timezoneSchema>;
