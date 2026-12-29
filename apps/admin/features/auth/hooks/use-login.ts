"use client";

import { useState } from "react";
import { loginResponseSchema } from "@repo/contracts/auth";

import { request } from "@/lib/api/client";

export function useLogin() {
  const [isMutating, setIsMutating] = useState(false);

  async function login(email: string, password: string) {
    setIsMutating(true);
    try {
      return await request("/auth/login", loginResponseSchema, {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
    } finally {
      setIsMutating(false);
    }
  }

  return { login, isMutating };
}
