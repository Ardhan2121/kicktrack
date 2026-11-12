"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { ReactTable, RowData } from "@tanstack/react-table";
import { XIcon } from "lucide-react";

import { Button } from "@repo/ui/components/button";
import type { DataTableFeatures } from "@repo/ui/components/data-table";
import { DataTableViewOptions } from "@repo/ui/components/data-table-view-options";
import { Input } from "@repo/ui/components/input";

interface DataTableToolbarProps<TData extends RowData> {
  table: ReactTable<DataTableFeatures, TData>;
  children?: ReactNode;
  searchColumn?: string;
  searchPlaceholder?: string;
  columnLabels?: Record<string, string>;
  showViewOptions?: boolean;
  searchDebounceMs?: number;
}

function DataTableToolbar<TData extends RowData>({
  table,
  children,
  searchColumn,
  searchPlaceholder = "Cari data...",
  columnLabels,
  showViewOptions = true,
  searchDebounceMs = 250,
}: DataTableToolbarProps<TData>) {
  const column = searchColumn ? table.getColumn(searchColumn) : undefined;
  const filterValue = column?.getFilterValue();
  const externalSearchValue =
    typeof filterValue === "string" ? filterValue : "";
  const [searchValue, setSearchValue] = useState(externalSearchValue);
  const isFiltered = table.state.columnFilters.length > 0;

  useEffect(() => {
    setSearchValue(externalSearchValue);
  }, [externalSearchValue]);

  useEffect(() => {
    if (!column || searchValue === externalSearchValue) return;

    const timeout = window.setTimeout(() => {
      column.setFilterValue(searchValue);
    }, searchDebounceMs);

    return () => window.clearTimeout(timeout);
  }, [column, externalSearchValue, searchDebounceMs, searchValue]);

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        {column ? (
          <Input
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="sm:max-w-sm"
          />
        ) : null}
        {children}
        {isFiltered ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => table.resetColumnFilters()}
          >
            <XIcon data-icon="inline-start" />
            Reset filter
          </Button>
        ) : null}
      </div>
      {showViewOptions ? (
        <DataTableViewOptions table={table} columnLabels={columnLabels} />
      ) : null}
    </div>
  );
}

export { DataTableToolbar };
export type { DataTableToolbarProps };
