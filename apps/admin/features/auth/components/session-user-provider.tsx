"use client";

import type { AuthUser } from "@repo/contracts/auth";
import { createContext, useContext, type ReactNode } from "react";

// Sumber data user di client. Diisi dari SSR (app]/layout.tsx lewat
// requestServer("/auth/me") — tidak ada call API tambahan di client.
const SessionUserContext = createContext<AuthUser | null>(null);

interface SessionUserProviderProps {
  user: AuthUser;
  children: ReactNode;
}

export function SessionUserProvider({
  user,
  children,
}: SessionUserProviderProps) {
  return (
    <SessionUserContext.Provider value={user}>
      {children}
    </SessionUserContext.Provider>
  );
}

// Null = provider belum terpasang (bug wiring). Pemanggil boleh
// memutuskan fallback-nya sendiri, mis. treat sebagai owner dan
// berdua backend 403 sebagai jaring pengaman.
export function useSessionUser(): AuthUser | null {
  return useContext(SessionUserContext);
}
