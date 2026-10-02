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
  const [fieldTypes, setFieldTypes] = useState(initialFields.types);
  const [fieldUnits, setFieldUnits] = useState(initialFields.units);
  const [selectedFieldType, setSelectedFieldType] = useState<FieldType>();
  const [selectedFieldUnit, setSelectedFieldUnit] = useState<FieldUnit>();
  const [initialFieldTypeId, setInitialFieldTypeId] = useState<string>();
  const [statusTarget, setStatusTarget] = useState<FieldStatusTarget>();
  const [typeFormOpen, setTypeFormOpen] = useState(false);
  const [unitFormOpen, setUnitFormOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  function saveFieldType(values: CreateFieldTypeInput) {
    if (selectedFieldType) {
      setFieldTypes((current) =>
        current.map((fieldType) =>
          fieldType.id === selectedFieldType.id
            ? { ...fieldType, ...values }
            : fieldType,
        ),
      );
      return;
    }

    const fieldType: FieldType = {
      id: `field-type-${Date.now()}`,
      name: values.name,
      isActive: true,
    };
    setFieldTypes((current) => [...current, fieldType]);
  }

  function saveFieldUnit(values: CreateFieldUnitInput) {
    if (selectedFieldUnit) {
      setFieldUnits((current) =>
        current.map((fieldUnit) =>
          fieldUnit.id === selectedFieldUnit.id
            ? { ...fieldUnit, ...values }
            : fieldUnit,
        ),
      );
      return;
    }

    const fieldUnit: FieldUnit = {
      id: `field-unit-${Date.now()}`,
      name: values.name,
      fieldTypeId: values.fieldTypeId,
      isActive: true,
    };
    setFieldUnits((current) => [...current, fieldUnit]);
  }

  function confirmStatusChange(target: FieldStatusTarget) {
    if (target.kind === "type") {
      setFieldTypes((current) =>
        current.map((fieldType) =>
          fieldType.id === target.value.id
            ? { ...fieldType, isActive: !fieldType.isActive }
            : fieldType,
        ),
      );
    } else {
      setFieldUnits((current) =>
        current.map((fieldUnit) =>
          fieldUnit.id === target.value.id
            ? { ...fieldUnit, isActive: !fieldUnit.isActive }
            : fieldUnit,
        ),
      );
    }

    setStatusOpen(false);
    setStatusTarget(undefined);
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
