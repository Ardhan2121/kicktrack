"use client";

import { Clock3 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@repo/ui/components/tooltip";

import { formatClock, formatTimeZoneShort } from "@/lib/datetime";
import { cn } from "@/lib/utils";

interface NowMarkerProps {
  time: string;
  timeZone: string;
  className?: string;
}

/** Penanda "sekarang" di garis jam: pill ikon + jam, tooltip saat hover. */
export function NowMarker({ time, timeZone, className }: NowMarkerProps) {
  const reduceMotion = useReducedMotion();
  const clock = formatClock(time);
  const zone = formatTimeZoneShort(timeZone);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`Sekarang ${clock} ${zone}`}
          className={cn(
            "bg-primary text-primary-foreground relative flex cursor-default items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium tabular-nums shadow-sm",
            className,
          )}
        >
          {reduceMotion ? null : (
            <motion.span
              aria-hidden
              className="bg-primary/40 absolute inset-0 rounded-full"
              animate={{ scale: [1, 1.35], opacity: [0.5, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            />
          )}
          <Clock3 className="relative size-3" aria-hidden />
          <span className="relative">{clock}</span>
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={6}>
        Sekarang {clock} · {zone} ({timeZone})
      </TooltipContent>
    </Tooltip>
  );
}
