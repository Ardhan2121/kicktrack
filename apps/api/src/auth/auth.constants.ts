/**
 * Fallback TTL sesi. Dipakai oleh JwtModule (expiry token), cookie
 * (maxAge), dan baris refresh token di DB — ketiganya harus selalu sinkron.
 */
export const ACCESS_TTL = { fallback: "15m", fallbackMs: 15 * 60_000 } as const;

export const REFRESH_TTL = {
  fallback: "7d",
  fallbackMs: 7 * 86_400_000,
} as const;
