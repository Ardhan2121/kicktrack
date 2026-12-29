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

/**
 * Normalisasi nomor Indonesia ke bentuk kanonis `62...` (BR-CUST-002).
 * `0812…`, `62812…`, `+62812…` (dengan spasi/strip) yang nomornya sama
 * menghasilkan string yang sama, sehingga cek unik di DB tepat sasaran.
 * Input diasumsikan sudah lolos `customerPhoneSchema`.
 */
export function normalizePhoneTo62(value: string): string {
  const parsed = parsePhoneNumberFromString(value.trim(), "ID");
  if (!parsed || parsed.country !== "ID") {
    throw new Error("Nomor telepon Indonesia tidak valid.");
  }
  return `62${parsed.nationalNumber}`;
}
