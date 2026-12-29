import "server-only";

import { cookies } from "next/headers";
import type { ZodType } from "zod";

import { request } from "./client";

// Server-only. Jangan impor dari file "use client".
export async function requestServer<T>(
  path: string,
  schema: ZodType<T>,
  init?: RequestInit,
): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("cookie", (await cookies()).toString());

  return request(path, schema, {
    ...init,
    cache: "no-store",
    headers,
  });
}
