import { cookies } from "next/headers";

import { VenueSettingsPage } from "@/features/venue/components/venue-settings-page";
import { getVenueSettings } from "@/features/venue/data/venue";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export default async function VenueRoute() {
  let initialSettings = getVenueSettings();
  try {
    const res = await fetch(`${API_URL}/venue-settings`, {
      headers: { cookie: (await cookies()).toString() },
      cache: "no-store",
    });
    if (res.ok) initialSettings = await res.json();
  } catch {
    // Fallback mock saat API mati; dibersihkan di Fase 6.
  }
  return <VenueSettingsPage initialSettings={initialSettings} />;
}
