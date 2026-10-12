import { customAlphabet } from "nanoid";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const SUFFIX_LENGTH = 4;

const generateSuffix = customAlphabet(ALPHABET, SUFFIX_LENGTH);

function compactDate(date: string): string {
  return date.replaceAll("-", "");
}

export function newBookingCode(date: string): string {
  return `BK-${compactDate(date)}-${generateSuffix()}`;
}

export function newReceiptNumber(today: string): string {
  return `KW-${compactDate(today)}-${generateSuffix()}`;
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}
