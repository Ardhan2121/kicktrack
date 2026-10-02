"use client";

import type { PricingRule } from "@repo/contracts/pricing";
import type { FieldType } from "@repo/contracts/fields";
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
import { CircleAlert, CircleCheck, CircleOff } from "lucide-react";

import { formatPricingDays } from "../lib/pricing";

interface PricingRuleStatusDialogProps {
  rule?: PricingRule;
  fieldType?: FieldType;
  conflictingRule?: PricingRule;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (rule: PricingRule) => void;
}

export function PricingRuleStatusDialog({
  rule,
  fieldType,
  conflictingRule,
  open,
  onOpenChange,
  onConfirm,
}: PricingRuleStatusDialogProps) {
  if (!rule || !fieldType) return null;

  const willDeactivate = rule.isActive;
  const Icon = conflictingRule
    ? CircleAlert
    : willDeactivate
      ? CircleOff
      : CircleCheck;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>
            {conflictingRule
              ? "Tarif tidak dapat diaktifkan"
              : willDeactivate
                ? "Nonaktifkan tarif?"
                : "Aktifkan tarif?"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {conflictingRule
              ? `Tarif ini bertumpuk dengan aturan aktif untuk ${formatPricingDays(conflictingRule.days)}, pukul ${conflictingRule.startTime}-${conflictingRule.endTime}. Edit salah satu aturan terlebih dahulu.`
              : `Tarif ${fieldType.name} untuk ${formatPricingDays(rule.days)}, pukul ${rule.startTime}-${rule.endTime}, akan ${willDeactivate ? "dinonaktifkan" : "diaktifkan"} tanpa mengubah harga booking lama.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            {conflictingRule ? "Tutup" : "Batal"}
          </AlertDialogCancel>
          {conflictingRule ? null : (
            <AlertDialogAction
              variant={willDeactivate ? "destructive" : "default"}
              onClick={() => onConfirm(rule)}
            >
              {willDeactivate ? "Nonaktifkan" : "Aktifkan"}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
