import { Badge } from "@repo/ui/components/badge";

import { ENTITY_STATUS_LABELS } from "@/lib/labels";

export function EntityStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge
      variant={isActive ? "outline" : "destructive"}
      className={
        isActive
          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          : undefined
      }
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {isActive
        ? ENTITY_STATUS_LABELS.active
        : ENTITY_STATUS_LABELS.inactive}
    </Badge>
  );
}
