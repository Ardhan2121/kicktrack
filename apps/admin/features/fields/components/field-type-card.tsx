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
import { cn } from "@repo/ui/lib/utils";
import {
  CircleCheck,
  CircleOff,
  MoreHorizontal,
  Pencil,
  Plus,
} from "lucide-react";

import { FieldSketch } from "./field-sketch";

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
  const activeUnits = units.filter((unit) => unit.isActive).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <StatusDot isActive={fieldType.isActive} />
          {fieldType.name}
        </CardTitle>
        <CardDescription>
          {units.length} unit · {activeUnits} aktif
        </CardDescription>
        <CardAction>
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
        </CardAction>
      </CardHeader>
      <CardContent>
        {units.length === 0 ? (
          <button
            type="button"
            className="border-border hover:bg-accent/50 flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-8 transition-colors"
            onClick={() => onAddUnit(fieldType)}
          >
            <FieldSketch />
            <span className="text-muted-foreground text-sm">
              Belum ada unit — klik untuk menambah
            </span>
          </button>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {units.map((unit) => {
              const UnitStatusIcon = unit.isActive ? CircleOff : CircleCheck;

              return (
                <li key={unit.id}>
                  <article
                    className={cn(
                      "border-border bg-card hover:border-foreground/20 flex flex-col rounded-xl border transition-colors",
                      !unit.isActive && "opacity-55",
                    )}
                  >
                    <button
                      type="button"
                      className="group relative flex aspect-[8/5] w-full items-center justify-center p-3"
                      onClick={() => onEditUnit(unit)}
                      aria-label={`Edit unit ${unit.name}`}
                    >
                      <FieldSketch />
                      {!unit.isActive && (
                        <span className="text-muted-foreground absolute right-2 bottom-2 text-[10px] font-medium tracking-wide uppercase">
                          Nonaktif
                        </span>
                      )}
                    </button>
                    <div className="border-border flex items-center justify-between gap-2 border-t px-3 py-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <StatusDot isActive={unit.isActive} />
                        <p className="truncate text-sm font-medium">
                          {unit.name}
                        </p>
                      </div>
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
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function StatusDot({ isActive }: { isActive: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-1.5 shrink-0 rounded-full",
        isActive ? "bg-primary" : "bg-muted-foreground/40",
      )}
    />
  );
}
