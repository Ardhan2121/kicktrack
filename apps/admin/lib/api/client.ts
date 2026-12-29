import { errorSchema } from "@repo/contracts/base/error";
import {
  changePasswordResponseSchema,
  logoutResponseSchema,
  meResponseSchema,
} from "@repo/contracts/auth";
import type {
  ChangePasswordRequest,
  ChangePasswordResponse,
} from "@repo/contracts/auth";
import type { ZodType } from "zod";

import {
  CLIENT_ERROR_MESSAGES,
  isServerErrorCode,
  ApiError,
} from "./shared";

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
  if (!parsed.success || !isServerErrorCode(parsed.data.code)) {
    return new ApiError("UNKNOWN", CLIENT_ERROR_MESSAGES.UNKNOWN);
  }
  return new ApiError(parsed.data.code, parsed.data.message);
}

// Endpoints auth tidak boleh menanti refresh (menghindari loop rekursif:
// refresh gagal 401 justru memicu refresh lagi).
function isAuthEndpoint(path: string): boolean {
  return path.startsWith("/auth/");
}

// Single-flight: banyak request yang 401 bersamaan hanya memanggil
// /auth/refresh satu kali; sisanya menunggu promise yang sama.
let refreshPromise: Promise<void> | null = null;

function performRefresh(): Promise<void> {
  refreshPromise ??= (async () => {
    const url = buildUrl("/auth/refresh");
    let res: Response;
    try {
      res = await fetch(url, { method: "POST", credentials: "include" });
    } catch {
      return;
    }
    if (!res.ok) {
      return;
    }
    const body = await readBody(res);
    if (!meResponseSchema.safeParse(body).success) {
      console.error("[api] respons refresh tidak sesuai kontrak");
    }
  })().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

/**
 * Fetch ke API NestJS dan validasi respons terhadap schema kontrak.
 * Tipe hasil di-infer dari `schema`, jadi tidak ada generic manual.
 * Kalau kena 401, sesi dicoba diperbarui lewat /auth/refresh (sekali,
 * single-flight) lalu request asli di-retry persis satu kali. 401 dari
 * guard terjadi sebelum handler jalan, jadi retry mutasi tetap aman.
 */
export async function request<T>(
  path: string,
  schema: ZodType<T>,
  init?: RequestInit,
  isRetry = false,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(buildUrl(path), {
      credentials: "include",
      ...init,
      headers: buildHeaders(init),
    });
  } catch {
    throw new ApiError(
      "NETWORK_ERROR",
      CLIENT_ERROR_MESSAGES.NETWORK_ERROR,
    );
  }

  if (res.status === 401 && !isAuthEndpoint(path) && !isRetry) {
    await performRefresh();
    return request(path, schema, init, true);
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
      CLIENT_ERROR_MESSAGES.INVALID_RESPONSE,
    );
  }
  return parsed.data;
}

export function logout() {
  return request("/auth/logout", logoutResponseSchema, { method: "POST" });
}

export function changePassword(
  input: ChangePasswordRequest,
): Promise<ChangePasswordResponse> {
  return request("/auth/password", changePasswordResponseSchema, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}
