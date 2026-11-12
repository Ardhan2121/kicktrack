"use client";

import type { ReactNode } from "react";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_equalsString,
  filterFn_inDateRange,
  filterFn_includesString,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type OnChangeFn,
  type PaginationState,
  type ReactTable,
  type RowData,
  type SortingState,
  type TableOptions,
} from "@tanstack/react-table";
import { SearchXIcon } from "lucide-react";

import { DataTablePagination } from "@repo/ui/components/data-table-pagination";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@repo/ui/components/empty";
import { Skeleton } from "@repo/ui/components/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";

const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: {
    equalsString: filterFn_equalsString,
    includesString: filterFn_includesString,
    inDateRange: filterFn_inDateRange,
  },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
});

type DataTableFeatures = typeof dataTableFeatures;

interface DataTableState {
  sorting?: SortingState;
  columnFilters?: ColumnFiltersState;
  columnVisibility?: ColumnVisibilityState;
  pagination?: PaginationState;
}

interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<DataTableFeatures, TData>[];
  data: readonly TData[];
  getRowId?: TableOptions<DataTableFeatures, TData>["getRowId"];
  toolbar?: (table: ReactTable<DataTableFeatures, TData>) => ReactNode;
  emptyState?: ReactNode;
  onRowClick?: (row: TData) => void;
  isLoading?: boolean;
  loadingRowCount?: number;
  showPagination?: boolean;
  pageSizeOptions?: readonly number[];
  initialState?: DataTableState;
  state?: DataTableState;
  onSortingChange?: OnChangeFn<SortingState>;
  onColumnFiltersChange?: OnChangeFn<ColumnFiltersState>;
  onColumnVisibilityChange?: OnChangeFn<ColumnVisibilityState>;
  onPaginationChange?: OnChangeFn<PaginationState>;
  manualSorting?: boolean;
  manualFiltering?: boolean;
  manualPagination?: boolean;
  pageCount?: number;
  rowCount?: number;
}

function DefaultEmptyState() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchXIcon />
        </EmptyMedia>
        <EmptyTitle>Data tidak ditemukan</EmptyTitle>
        <EmptyDescription>
          Belum ada data atau data tidak sesuai dengan filter aktif.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  toolbar,
  emptyState,
  onRowClick,
  isLoading = false,
  loadingRowCount = 5,
  showPagination = true,
  pageSizeOptions,
  initialState,
  state,
  onSortingChange,
  onColumnFiltersChange,
  onColumnVisibilityChange,
  onPaginationChange,
  manualSorting = false,
  manualFiltering = false,
  manualPagination = false,
  pageCount,
  rowCount,
}: DataTableProps<TData>) {
  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    getRowId,
    initialState,
    state,
    manualSorting,
    manualFiltering,
    manualPagination,
    pageCount,
    rowCount,
    ...(onSortingChange !== undefined ? { onSortingChange } : {}),
    ...(onColumnFiltersChange !== undefined ? { onColumnFiltersChange } : {}),
    ...(onColumnVisibilityChange !== undefined
      ? { onColumnVisibilityChange }
      : {}),
    ...(onPaginationChange !== undefined ? { onPaginationChange } : {}),
  });

  const rows = table.getRowModel().rows;
  const visibleColumnCount = Math.max(table.getVisibleLeafColumns().length, 1);

  return (
    <div className="flex flex-col gap-4">
      {toolbar ? toolbar(table) : null}
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id} colSpan={header.colSpan}>
                  {header.isPlaceholder ? null : (
                    <table.FlexRender header={header} />
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: loadingRowCount }, (_, rowIndex) => (
              <TableRow key={`loading-${rowIndex}`}>
                {Array.from(
                  { length: visibleColumnCount },
                  (_, columnIndex) => (
                    <TableCell key={`loading-${rowIndex}-${columnIndex}`}>
                      <Skeleton className="h-5 w-full" />
                    </TableCell>
                  ),
                )}
              </TableRow>
            ))
          ) : rows.length > 0 ? (
            rows.map((row) => (
              <TableRow
                key={row.id}
                onClick={
                  onRowClick ? () => onRowClick(row.original) : undefined
                }
                className={onRowClick ? "cursor-pointer" : undefined}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={visibleColumnCount}>
                {emptyState ?? <DefaultEmptyState />}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {showPagination ? (
        <DataTablePagination table={table} pageSizeOptions={pageSizeOptions} />
      ) : null}
    </div>
  );
}

export { DataTable, dataTableFeatures };
export type { DataTableFeatures, DataTableProps, DataTableState };
