"use client";

import type { FieldType } from "@repo/contracts/fields";
import type {
  CreatePricingRuleInput,
  PricingData,
  PricingRule,
} from "@repo/contracts/pricing";
import { Button } from "@repo/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@repo/ui/components/empty";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import { CircleDollarSign, Plus, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ApiError } from "@/lib/api/shared";
import { usePricing } from "@/features/pricing/hooks/use-pricing";
import { usePricingMutations } from "@/features/pricing/hooks/use-pricing-mutations";

import { PricingRuleFormSheet } from "./pricing-rule-form-sheet";
import { PricingRuleStatusDialog } from "./pricing-rule-status-dialog";
import { PricingTypeCard } from "./pricing-type-card";
import { findOverlappingPricingRule } from "../lib/pricing";
import { PRICING_STATUS_FILTER_OPTIONS } from "../constants/pricing-labels";

interface PricingPageProps {
  initialPricing: PricingData;
  fieldTypes: FieldType[];
}

type PricingStatusFilter = "all" | "active" | "inactive";

export function PricingPage({ initialPricing, fieldTypes }: PricingPageProps) {
  const { pricing, mutate } = usePricing(initialPricing);
  const { saveRule: persistRule, changeStatus: updateStatus } =
    usePricingMutations();
  const rules = pricing?.rules ?? initialPricing.rules;
  const [fieldTypeFilter, setFieldTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<PricingStatusFilter>("all");
  const [selectedRule, setSelectedRule] = useState<PricingRule>();
  const [initialFieldTypeId, setInitialFieldTypeId] = useState<string>();
  const [statusTarget, setStatusTarget] = useState<PricingRule>();
  const [formOpen, setFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  function toastPricingError(error: unknown) {
    if (error instanceof ApiError && error.code === "PRICING_RULE_OVERLAP") {
      toast.error("Tarif bertumpuk dengan aturan aktif lain.");
    } else if (
      error instanceof ApiError &&
      (error.code === "PRICING_RULE_NOT_FOUND" ||
        error.code === "FIELD_TYPE_NOT_FOUND")
    ) {
      toast.error("Data sudah berubah, memuat ulang daftar.");
      void mutate();
    } else if (error instanceof ApiError) {
      toast.error(error.message);
    } else {
      toast.error("Gagal menyimpan. Silakan coba lagi.");
    }
  }

  async function saveRule(values: CreatePricingRuleInput) {
    const isEditing = selectedRule !== undefined;
    try {
      await persistRule(selectedRule?.id, values);
      toast.success(
        isEditing ? "Tarif diperbarui." : "Tarif ditambahkan.",
      );
    } catch (error) {
      toastPricingError(error);
      throw error;
    }
  }

  function addRule(fieldType?: FieldType) {
    setSelectedRule(undefined);
    setInitialFieldTypeId(fieldType?.id);
    setFormOpen(true);
  }

  function editRule(rule: PricingRule) {
    setSelectedRule(rule);
    setInitialFieldTypeId(undefined);
    setFormOpen(true);
  }

  function changeRuleStatus(rule: PricingRule) {
    setStatusTarget(rule);
    setStatusOpen(true);
  }

  async function confirmStatusChange(rule: PricingRule) {
    const conflict = findOverlappingPricingRule(rules, {
      ...rule,
      isActive: true,
    });
    if (!rule.isActive && conflict) return;

    try {
      await updateStatus(rule.id, !rule.isActive);
      setStatusOpen(false);
      setStatusTarget(undefined);
      toast.success(
        rule.isActive ? "Tarif dinonaktifkan." : "Tarif diaktifkan.",
      );
    } catch (error) {
      toastPricingError(error);
    }
  }

  function changeFormOpen(open: boolean) {
    setFormOpen(open);
    if (!open) {
      setSelectedRule(undefined);
      setInitialFieldTypeId(undefined);
    }
  }

  function changeStatusOpen(open: boolean) {
    setStatusOpen(open);
    if (!open) setStatusTarget(undefined);
  }

  function changeStatusFilter(value: string) {
    if (value === "all" || value === "active" || value === "inactive") {
      setStatusFilter(value);
    }
  }

  function resetFilters() {
    setFieldTypeFilter("all");
    setStatusFilter("all");
  }

  const visibleFieldTypes = fieldTypes.filter(
    (fieldType) =>
      fieldTypeFilter === "all" || fieldType.id === fieldTypeFilter,
  );
  const visibleGroups = visibleFieldTypes
    .map((fieldType) => ({
      fieldType,
      rules: rules.filter(
        (rule) =>
          rule.fieldTypeId === fieldType.id &&
          (statusFilter === "all" ||
            (statusFilter === "active" && rule.isActive) ||
            (statusFilter === "inactive" && !rule.isActive)),
      ),
    }))
    .filter((group) => group.rules.length > 0);
  const activeRuleCount = rules.filter((rule) => rule.isActive).length;
  const coveredTypeCount = new Set(rules.map((rule) => rule.fieldTypeId)).size;
  const statusFieldType = fieldTypes.find(
    (fieldType) => fieldType.id === statusTarget?.fieldTypeId,
  );
  const statusConflict =
    statusTarget && !statusTarget.isActive
      ? findOverlappingPricingRule(rules, {
          ...statusTarget,
          isActive: true,
        })
      : undefined;
  const hasFilters = fieldTypeFilter !== "all" || statusFilter !== "all";

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <p className="text-primary text-sm font-medium">Konfigurasi harga</p>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Tarif
          </h1>
          <p className="text-muted-foreground text-sm">
            Kelola harga per sesi berdasarkan tipe lapangan, hari, dan jam.
          </p>
        </div>
        <Button disabled={fieldTypes.length === 0} onClick={() => addRule()}>
          <Plus data-icon="inline-start" />
          Tambah tarif
        </Button>
      </section>

      <section
        className="grid gap-4 sm:grid-cols-3"
        aria-label="Ringkasan tarif"
      >
        <StatCard label="Total aturan" value={rules.length} />
        <StatCard label="Tarif aktif" value={activeRuleCount} />
        <StatCard
          label="Tipe tercakup"
          value={`${coveredTypeCount} dari ${fieldTypes.length}`}
        />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Filter tarif</CardTitle>
          <CardDescription>
            Tampilkan aturan berdasarkan tipe lapangan dan status.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Select value={fieldTypeFilter} onValueChange={setFieldTypeFilter}>
            <SelectTrigger
              className="w-full sm:w-56"
              aria-label="Filter tipe lapangan"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">Semua tipe</SelectItem>
                {fieldTypes.map((fieldType) => (
                  <SelectItem key={fieldType.id} value={fieldType.id}>
                    {fieldType.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={changeStatusFilter}>
            <SelectTrigger
              className="w-full sm:w-48"
              aria-label="Filter status tarif"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {PRICING_STATUS_FILTER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button variant="ghost" disabled={!hasFilters} onClick={resetFilters}>
            <RotateCcw data-icon="inline-start" />
            Reset filter
          </Button>
        </CardContent>
      </Card>

      {rules.length === 0 ? (
        <PricingEmptyState
          title="Belum ada tarif"
          description="Tambahkan aturan tarif pertama agar harga sesi dapat dihitung."
          actionLabel="Tambah tarif pertama"
          onAction={() => addRule()}
        />
      ) : visibleGroups.length === 0 ? (
        <PricingEmptyState
          title="Tarif tidak ditemukan"
          description="Tidak ada aturan yang cocok dengan filter saat ini."
          actionLabel="Reset filter"
          onAction={resetFilters}
        />
      ) : (
        <section className="flex flex-col gap-6" aria-label="Daftar tarif">
          {visibleGroups.map(({ fieldType, rules: typeRules }) => (
            <PricingTypeCard
              key={fieldType.id}
              fieldType={fieldType}
              rules={typeRules}
              onAddRule={addRule}
              onEditRule={editRule}
              onChangeStatus={changeRuleStatus}
            />
          ))}
        </section>
      )}

      <PricingRuleFormSheet
        key={selectedRule?.id ?? initialFieldTypeId ?? "new-pricing-rule"}
        rule={selectedRule}
        rules={rules}
        fieldTypes={fieldTypes}
        initialFieldTypeId={initialFieldTypeId}
        open={formOpen}
        onOpenChange={changeFormOpen}
        onSave={saveRule}
      />

      <PricingRuleStatusDialog
        rule={statusTarget}
        fieldType={statusFieldType}
        conflictingRule={statusConflict}
        open={statusOpen}
        onOpenChange={changeStatusOpen}
        onConfirm={confirmStatusChange}
      />
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tracking-tight">{value}</p>
      </CardContent>
    </Card>
  );
}

function PricingEmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CircleDollarSign />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={onAction}>{actionLabel}</Button>
      </EmptyContent>
    </Empty>
  );
}
