import "server-only";

import { redirect } from "next/navigation";
import { meResponseSchema } from "@repo/contracts/auth";

import { can, type Permission } from "@/config/authorization";
import { requestServer } from "@/lib/api/server";

/**
 * Gate halaman SSR — cerminan RolesGuard backend di tingkat UI.
 * Panggil di awal route server: `await requirePagePermission("...")`.
 * Kalau role gak punya izin, alihkan ke /dashboard (backend tetap
 * sumber kebenaran; ini hanya UX untuk akses URL langsung).
 */
export async function requirePagePermission(
  permission: Permission,
): Promise<void> {
  const { user } = await requestServer("/auth/me", meResponseSchema);
  if (!can(user, permission)) {
    redirect("/dashboard");
  }
}
