import "server-only";

import { cookies } from "next/headers";

import { request } from "./client";

// Server-only. Jangan impor dari file "use client".
export async function requestServer<T>(path: string, init?: RequestInit) {
  return request<T>(path, {
    ...init,
    cache: "no-store",
    headers: {
      ...init?.headers,
      cookie: (await cookies()).toString(),
    },
  });
}
