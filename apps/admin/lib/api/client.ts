import { errorSchema } from "@repo/contracts/base/error";
import { logoutResponseSchema, meResponseSchema } from "@repo/contracts/auth";
import type { ZodType } from "zod";

import type { AppErrorCode } from "./error-messages";
import { ApiError } from "./shared";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"
).replace(/\/+$/, "");

function buildUrl(path: string): string {
  return `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function buildHeaders(init?: RequestInit): Headers {
  const headers = new Headers(init?.headers);
  const hasBody = init?.body !== undefined && init.body !== null;
  if (
    hasBody &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }
  return headers;
}

async function readBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (text.length === 0) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

function toApiError(body: unknown): ApiError {
  const parsed = errorSchema.safeParse(body);
  if (!parsed.success) {
    return new ApiError("UNKNOWN", "Terjadi kesalahan.");
  }
  return new ApiError(parsed.data.code as AppErrorCode, parsed.data.message);
}

/**
 * Fetch ke API NestJS dan validasi respons terhadap schema kontrak.
 * Tipe hasil di-infer dari `schema`, jadi tidak ada generic manual.
 */
export async function request<T>(
  path: string,
  schema: ZodType<T>,
  init?: RequestInit,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(buildUrl(path), {
      credentials: "include",
      ...init,
      headers: buildHeaders(init),
    });
  } catch {
    throw new ApiError("NETWORK_ERROR", "Tidak dapat menghubungi server.");
  }

  const body = await readBody(res);

  if (!res.ok) {
    // Kode mentah dari server dipertahankan apa adanya; toastApiError yang
    // memutuskan katalog vs fallback saat ditampilkan.
    throw toApiError(body);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    if (process.env.NODE_ENV !== "production") {
      console.error(`[api] respons tidak sesuai kontrak: ${path}`, {
        issues: parsed.error.issues,
      });
    }
    throw new ApiError(
      "INVALID_RESPONSE",
      "Respons server tidak sesuai kontrak.",
    );
  }
  return parsed.data;
}

export function getMe() {
  return request("/auth/me", meResponseSchema);
}

export function logout() {
  return request("/auth/logout", logoutResponseSchema, { method: "POST" });
}
