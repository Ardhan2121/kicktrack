"use client";

import type { ReactTable, RowData } from "@tanstack/react-table";

import type { DataTableFeatures } from "@repo/ui/components/data-table";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";

interface DataTableSelectFilterOption {
  label: string;
  value: string;
}

interface DataTableSelectFilterProps<TData extends RowData> {
  table: ReactTable<DataTableFeatures, TData>;
  columnId: string;
  options: readonly DataTableSelectFilterOption[];
  allLabel: string;
  ariaLabel?: string;
}

function DataTableSelectFilter<TData extends RowData>({
  table,
  columnId,
  options,
  allLabel,
  ariaLabel = allLabel,
}: DataTableSelectFilterProps<TData>) {
  const column = table.getColumn(columnId);

  if (!column) return null;

  const filterValue = column.getFilterValue();
  const value = typeof filterValue === "string" ? filterValue : "all";
  const selectedLabel =
    value === "all"
      ? allLabel
      : (options.find((option) => option.value === value)?.label ?? allLabel);

  return (
    <Select
      value={value}
      onValueChange={(nextValue) =>
        column.setFilterValue(nextValue === "all" ? undefined : nextValue)
      }
    >
      <SelectTrigger size="sm" aria-label={ariaLabel}>
        <SelectValue>{selectedLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="all">{allLabel}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

export { DataTableSelectFilter };
export type { DataTableSelectFilterOption, DataTableSelectFilterProps };
