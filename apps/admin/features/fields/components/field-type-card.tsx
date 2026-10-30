"use client";

import type { FieldType, FieldUnit } from "@repo/contracts/fields";
import { Button } from "@repo/ui/components/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@repo/ui/components/empty";
import { cn } from "@repo/ui/lib/utils";
import {
  CircleCheck,
  CircleOff,
  MoreHorizontal,
  Pencil,
  Plus,
} from "lucide-react";

import { EntityStatusBadge } from "@/features/shared/entity-status-badge";

interface FieldTypeCardProps {
  fieldType: FieldType;
  units: FieldUnit[];
  onAddUnit: (fieldType: FieldType) => void;
  onEditType: (fieldType: FieldType) => void;
  onEditUnit: (fieldUnit: FieldUnit) => void;
  onChangeTypeStatus: (fieldType: FieldType) => void;
  onChangeUnitStatus: (fieldUnit: FieldUnit) => void;
}

export function FieldTypeCard({
  fieldType,
  units,
  onAddUnit,
  onEditType,
  onEditUnit,
  onChangeTypeStatus,
  onChangeUnitStatus,
}: FieldTypeCardProps) {
  const TypeStatusIcon = fieldType.isActive ? CircleOff : CircleCheck;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{fieldType.name}</CardTitle>
        <CardDescription>{units.length} unit lapangan</CardDescription>
        <CardAction>
          <div className="flex items-center gap-2">
            <EntityStatusBadge isActive={fieldType.isActive} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Tindakan untuk ${fieldType.name}`}
                >
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuItem onSelect={() => onAddUnit(fieldType)}>
                    <Plus />
                    Tambah unit
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onEditType(fieldType)}>
                    <Pencil />
                    Edit tipe
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant={fieldType.isActive ? "destructive" : "default"}
                    onSelect={() => onChangeTypeStatus(fieldType)}
                  >
                    <TypeStatusIcon />
                    {fieldType.isActive ? "Nonaktifkan tipe" : "Aktifkan tipe"}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardAction>
      </CardHeader>
      <CardContent>
        {units.length === 0 ? (
          <Empty className="p-6">
            <EmptyHeader>
              <EmptyTitle>Belum ada unit</EmptyTitle>
              <EmptyDescription>
                Tambahkan lapangan fisik ke dalam tipe ini.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={() => onAddUnit(fieldType)}>
                <Plus data-icon="inline-start" />
                Tambah unit
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {units.map((unit) => {
              const UnitStatusIcon = unit.isActive ? CircleOff : CircleCheck;
              const unitCode = unit.name.split(" ").at(-1) ?? unit.name;

              return (
                <article
                  key={unit.id}
                  className="bg-card flex flex-col gap-3 rounded-xl border p-3 shadow-xs"
                >
                  <button
                    type="button"
                    className={cn(
                      "flex aspect-video w-full items-center justify-center rounded-lg border transition-colors",
                      unit.isActive
                        ? "border-primary/20 bg-primary/10 text-primary hover:bg-primary/15"
                        : "border-border bg-muted text-muted-foreground hover:bg-muted/80",
                    )}
                    onClick={() => onEditUnit(unit)}
                    aria-label={`Edit unit ${unit.name}`}
                  >
                    <span className="text-3xl font-semibold tracking-tight">
                      {unitCode}
                    </span>
                  </button>
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {unit.name}
                      </p>
                      <p className="text-muted-foreground truncate text-xs">
                        {fieldType.name}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <EntityStatusBadge isActive={unit.isActive} />
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Tindakan untuk unit ${unit.name}`}
                          >
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuGroup>
                            <DropdownMenuItem onSelect={() => onEditUnit(unit)}>
                              <Pencil />
                              Edit unit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              variant={
                                unit.isActive ? "destructive" : "default"
                              }
                              onSelect={() => onChangeUnitStatus(unit)}
                            >
                              <UnitStatusIcon />
                              {unit.isActive
                                ? "Nonaktifkan unit"
                                : "Aktifkan unit"}
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
