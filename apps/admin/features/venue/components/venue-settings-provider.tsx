"use client";

import type { VenueSettings } from "@repo/contracts/venue";
import type { ReactNode } from "react";
import { SWRConfig } from "swr";

interface VenueSettingsProviderProps {
  initialSettings: VenueSettings;
  children: ReactNode;
}

export function VenueSettingsProvider({
  initialSettings,
  children,
}: VenueSettingsProviderProps) {
  return (
    <SWRConfig value={{ fallback: { "/venue-settings": initialSettings } }}>
      {children}
    </SWRConfig>
  );
}
