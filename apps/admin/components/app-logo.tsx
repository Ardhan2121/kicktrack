"use client";

import { useTheme } from "@teispace/next-themes";
import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface AppLogoProps {
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
}

export function AppLogo({
  width = 48,
  height = 48,
  className,
  priority = true,
}: AppLogoProps) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sebelum mounted (SSR), render versi dark agar cocok dengan
  // defaultTheme="dark" dan tidak terjadi hydration mismatch.
  const isDark = !mounted || resolvedTheme !== "light";

  return (
    <Image
      src={isDark ? "/logo-dark.svg" : "/logo-light.svg"}
      alt="Logo KickTrack"
      width={width}
      height={height}
      priority={priority}
      className={cn("shrink-0", className)}
    />
  );
}
