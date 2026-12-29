"use client";

import type { FieldType, FieldUnit } from "@repo/contracts/fields";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@repo/ui/components/alert-dialog";
import { CircleCheck, CircleOff } from "lucide-react";

export type FieldStatusTarget =
  { kind: "type"; value: FieldType } | { kind: "unit"; value: FieldUnit };

interface FieldStatusDialogProps {
  target?: FieldStatusTarget;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (target: FieldStatusTarget) => void;
}

export function FieldStatusDialog({
  target,
  open,
  onOpenChange,
  onConfirm,
}: FieldStatusDialogProps) {
  if (!target) return null;

  const willDeactivate = target.value.isActive;
  const entityLabel = target.kind === "type" ? "tipe" : "unit";
  const Icon = willDeactivate ? CircleOff : CircleCheck;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>
            {willDeactivate
              ? `Nonaktifkan ${entityLabel}?`
              : `Aktifkan ${entityLabel}?`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            Status {target.value.name} akan diubah tanpa menghapus unit,
            booking, atau riwayat yang sudah tersimpan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            variant={willDeactivate ? "destructive" : "default"}
            onClick={() => onConfirm(target)}
          >
            {willDeactivate ? "Nonaktifkan" : "Aktifkan"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
