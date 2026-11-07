import { ERROR_CATALOG } from "@repo/contracts/base/error";
import type { ServerErrorCode } from "@repo/contracts/base/error";

// Kode buatan sisi frontend (lib/api/client.ts), bukan dari backend.
export type ClientErrorCode = "NETWORK_ERROR" | "INVALID_RESPONSE" | "UNKNOWN";

export type AppErrorCode = ServerErrorCode | ClientErrorCode;

export const CLIENT_ERROR_MESSAGES: Record<ClientErrorCode, string> = {
  NETWORK_ERROR: "Tidak dapat menghubungi server.",
  INVALID_RESPONSE: "Respons server tidak sesuai kontrak.",
  UNKNOWN: "Terjadi kesalahan.",
};

export const FALLBACK_ERROR_MESSAGE = "Gagal menyimpan. Silakan coba lagi.";

export function isServerErrorCode(code: string): code is ServerErrorCode {
  return code in ERROR_CATALOG;
}

export function errorMessageOf(code: AppErrorCode): string {
  return isServerErrorCode(code)
    ? ERROR_CATALOG[code].message
    : CLIENT_ERROR_MESSAGES[code];
}

export class ApiError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}
