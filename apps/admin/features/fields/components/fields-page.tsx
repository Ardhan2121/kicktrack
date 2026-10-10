"use client";

import type {
  CreateFieldTypeInput,
  CreateFieldUnitInput,
  FieldsData,
  FieldType,
  FieldUnit,
} from "@repo/contracts/fields";
import { Button } from "@repo/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@repo/ui/components/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@repo/ui/components/empty";
import { Map, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ApiError } from "@/lib/api/shared";
import { useFields } from "@/features/fields/hooks/use-fields";
import { useFieldMutations } from "@/features/fields/hooks/use-field-mutations";

import {
  FieldStatusDialog,
  type FieldStatusTarget,
} from "./field-status-dialog";
import { FieldTypeCard } from "./field-type-card";
import { FieldTypeFormSheet } from "./field-type-form-sheet";
import { FieldUnitFormSheet } from "./field-unit-form-sheet";

interface FieldsPageProps {
  initialFields: FieldsData;
}

export function FieldsPage({ initialFields }: FieldsPageProps) {
  const { fields, mutate } = useFields(initialFields);
  const { saveType, saveUnit, changeStatus: updateStatus } =
    useFieldMutations();
  const fieldTypes = fields?.types ?? initialFields.types;
  const fieldUnits = fields?.units ?? initialFields.units;
  const [selectedFieldType, setSelectedFieldType] = useState<FieldType>();
  const [selectedFieldUnit, setSelectedFieldUnit] = useState<FieldUnit>();
  const [initialFieldTypeId, setInitialFieldTypeId] = useState<string>();
  const [statusTarget, setStatusTarget] = useState<FieldStatusTarget>();
  const [typeFormOpen, setTypeFormOpen] = useState(false);
  const [unitFormOpen, setUnitFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  function toastFieldError(error: unknown) {
    if (
      error instanceof ApiError &&
      error.code === "FIELD_TYPE_HAS_ACTIVE_UNITS"
    ) {
      toast.error("Nonaktifkan dulu semua unit aktif tipe ini.");
    } else if (
      error instanceof ApiError &&
      (error.code === "FIELD_TYPE_NOT_FOUND" ||
        error.code === "FIELD_UNIT_NOT_FOUND")
    ) {
      toast.error("Data sudah berubah, memuat ulang daftar.");
      void mutate();
    } else if (error instanceof ApiError) {
      toast.error(error.message);
    } else {
      toast.error("Gagal menyimpan. Silakan coba lagi.");
    }
  }

  async function saveFieldType(values: CreateFieldTypeInput) {
    const isEditing = selectedFieldType !== undefined;
    try {
      await saveType(selectedFieldType?.id, values);
      toast.success(
        isEditing ? "Tipe lapangan diperbarui." : "Tipe lapangan ditambahkan.",
      );
    } catch (error) {
      toastFieldError(error);
      throw error;
    }
  }

  async function saveFieldUnit(values: CreateFieldUnitInput) {
    const isEditing = selectedFieldUnit !== undefined;
    try {
      await saveUnit(selectedFieldUnit?.id, values);
      toast.success(
        isEditing ? "Unit lapangan diperbarui." : "Unit lapangan ditambahkan.",
      );
    } catch (error) {
      toastFieldError(error);
      throw error;
    }
  }

  async function confirmStatusChange(target: FieldStatusTarget) {
    const entityLabel = target.kind === "type" ? "Tipe" : "Unit";
    try {
      await updateStatus(target.kind, target.value.id, !target.value.isActive);
      setStatusOpen(false);
      setStatusTarget(undefined);
      toast.success(
        target.value.isActive
          ? `${entityLabel} dinonaktifkan.`
          : `${entityLabel} diaktifkan.`,
      );
    } catch (error) {
      toastFieldError(error);
    }
  }

  function addFieldType() {
    setSelectedFieldType(undefined);
    setTypeFormOpen(true);
  }

  function editFieldType(fieldType: FieldType) {
    setSelectedFieldType(fieldType);
    setTypeFormOpen(true);
  }

  function addFieldUnit(fieldType?: FieldType) {
    setSelectedFieldUnit(undefined);
    setInitialFieldTypeId(fieldType?.id);
    setUnitFormOpen(true);
  }

  function editFieldUnit(fieldUnit: FieldUnit) {
    setSelectedFieldUnit(fieldUnit);
    setInitialFieldTypeId(undefined);
    setUnitFormOpen(true);
  }

  function changeStatus(target: FieldStatusTarget) {
    setStatusTarget(target);
    setStatusOpen(true);
  }

  function changeTypeFormOpen(open: boolean) {
    setTypeFormOpen(open);
    if (!open) setSelectedFieldType(undefined);
  }

  function changeUnitFormOpen(open: boolean) {
    setUnitFormOpen(open);
    if (!open) {
      setSelectedFieldUnit(undefined);
      setInitialFieldTypeId(undefined);
    }
  }

  function changeStatusOpen(open: boolean) {
    setStatusOpen(open);
    if (!open) setStatusTarget(undefined);
  }

  const activeUnitCount = fieldUnits.filter((unit) => unit.isActive).length;

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <p className="text-primary text-sm font-medium">Konfigurasi venue</p>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Lapangan
          </h1>
          <p className="text-muted-foreground text-sm">
            Kelola tipe lapangan dan unit fisik yang memiliki jadwal sendiri.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            disabled={fieldTypes.length === 0}
            onClick={() => addFieldUnit()}
          >
            <Plus data-icon="inline-start" />
            Tambah unit
          </Button>
          <Button onClick={addFieldType}>
            <Plus data-icon="inline-start" />
            Tambah tipe
          </Button>
        </div>
      </section>

      <section
        className="grid gap-4 sm:grid-cols-3"
        aria-label="Ringkasan lapangan"
      >
        <StatCard label="Tipe lapangan" value={fieldTypes.length} />
        <StatCard label="Total unit" value={fieldUnits.length} />
        <StatCard label="Unit aktif" value={activeUnitCount} />
      </section>

      {fieldTypes.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Map />
            </EmptyMedia>
            <EmptyTitle>Belum ada tipe lapangan</EmptyTitle>
            <EmptyDescription>
              Buat tipe pertama sebelum menambahkan unit lapangan.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={addFieldType}>
              <Plus data-icon="inline-start" />
              Tambah tipe
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <section className="grid items-start gap-6 lg:grid-cols-2">
          {fieldTypes.map((fieldType) => (
            <FieldTypeCard
              key={fieldType.id}
              fieldType={fieldType}
              units={fieldUnits.filter(
                (fieldUnit) => fieldUnit.fieldTypeId === fieldType.id,
              )}
              onAddUnit={addFieldUnit}
              onEditType={editFieldType}
              onEditUnit={editFieldUnit}
              onChangeTypeStatus={(value) =>
                changeStatus({ kind: "type", value })
              }
              onChangeUnitStatus={(value) =>
                changeStatus({ kind: "unit", value })
              }
            />
          ))}
        </section>
      )}

      <FieldTypeFormSheet
        key={selectedFieldType?.id ?? "new-field-type"}
        fieldType={selectedFieldType}
        open={typeFormOpen}
        onOpenChange={changeTypeFormOpen}
        onSave={saveFieldType}
      />

      <FieldUnitFormSheet
        key={selectedFieldUnit?.id ?? initialFieldTypeId ?? "new-field-unit"}
        fieldUnit={selectedFieldUnit}
        fieldTypes={fieldTypes}
        initialFieldTypeId={initialFieldTypeId}
        open={unitFormOpen}
        onOpenChange={changeUnitFormOpen}
        onSave={saveFieldUnit}
      />

      <FieldStatusDialog
        target={statusTarget}
        open={statusOpen}
        onOpenChange={changeStatusOpen}
        onConfirm={confirmStatusChange}
      />
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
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
