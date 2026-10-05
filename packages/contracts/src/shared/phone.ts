import { parsePhoneNumberFromString } from "libphonenumber-js";
import { z } from "zod";

export const customerPhoneSchema = z
  .string()
  .trim()
  .min(1, "Nomor telepon wajib diisi.")
  .refine(
    (value) => {
      const parsed = parsePhoneNumberFromString(value.trim(), "ID");
      return (
        parsed?.isValid() === true &&
        parsed.country === "ID" &&
        parsed.nationalNumber.length >= 8 &&
        parsed.nationalNumber.length <= 13
      );
    },
    { message: "Gunakan nomor telepon Indonesia yang valid." },
  );
