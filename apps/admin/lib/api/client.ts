import type { AuthUser } from "@repo/contracts/auth";

import { ApiError } from "./shared";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError("NETWORK_ERROR", "Tidak dapat menghubungi server.");
  }

  const body = (await res.json().catch(() => null)) as {
    code?: string;
    message?: string;
  } | null;

  if (!res.ok) {
    throw new ApiError(
      typeof body?.code === "string" ? body.code : "UNKNOWN",
      typeof body?.message === "string" ? body.message : "Terjadi kesalahan.",
    );
  }
  return body as T;
}

export function getMe() {
  return request<{ user: AuthUser }>("/auth/me");
}

export function logout() {
  return request<{ ok: true }>("/auth/logout", { method: "POST" });
}
