'use client';

import * as React from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  SortingState,
  getSortedRowModel,
} from '@tanstack/react-table';
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Inbox,
  X,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export interface DynamicModularTableProps<TData> {
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  totalCount?: number;
  isLoading?: boolean;
  isFetching?: boolean;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  search?: string;
  onSearchChange?: (search: string) => void;
  searchPlaceholder?: string;
  onRefresh?: () => void;
  actions?: React.ReactNode;
  filters?: React.ReactNode;
  onRowClick?: (row: TData) => void;
  className?: string;
  emptyMessage?: string;
  pageSizeOptions?: number[];
}

export function DynamicModularTable<TData>({
  columns,
  data,
  totalCount = 0,
  isLoading = false,
  isFetching = false,
  page = 1,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  search = '',
  onSearchChange,
  searchPlaceholder = 'Search records...',
  onRefresh,
  actions,
  filters,
  onRowClick,
  className,
  emptyMessage = 'No records found matching your query.',
  pageSizeOptions = [10, 25, 50, 100],
}: DynamicModularTableProps<TData>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [searchInput, setSearchInput] = React.useState(search);
  const [internalRefreshing, setInternalRefreshing] = React.useState(false);

  const handleRefreshClick = async () => {
    if (!onRefresh) return;
    setInternalRefreshing(true);
    try {
      await Promise.resolve(onRefresh());
    } finally {
      setTimeout(() => setInternalRefreshing(false), 600);
    }
  };

  const isSpinning = isLoading || isFetching || internalRefreshing;

  // Debounce search input
  React.useEffect(() => {
    setSearchInput(search);
  }, [search]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        onSearchChange?.(searchInput);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, search, onSearchChange]);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
  });

  const totalPages = Math.ceil(totalCount / pageSize) || 1;
  const startRecord = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endRecord = Math.min(page * pageSize, totalCount);

  return (
    <div className={cn('w-full min-w-0', className)}>
      <div className="rounded-xl border border-border bg-card overflow-hidden w-full shadow-2xs">
        {/* Table Top Header: Search & Actions */}
        {(onSearchChange || filters || onRefresh || actions) && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 px-4 py-3 border-b border-border bg-card">
            {/* Left: Search Input & Filters */}
            <div className="flex flex-1 items-center gap-2.5 flex-wrap min-w-0">
              {onSearchChange && (
                <div className="relative flex-1 min-w-[220px] sm:max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                  <Input
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="pl-9 pr-7 h-8.5 text-xs rounded-lg bg-background/50 border-input hover:bg-background focus:bg-background transition-colors"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchInput('');
                        onSearchChange('');
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}

              {filters}
            </div>

            {/* Right: Refresh & Action Buttons */}
            <div className="flex items-center gap-2 shrink-0">
              {onRefresh && (
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8.5 w-8.5 rounded-lg text-muted-foreground hover:text-foreground border-input bg-background/50 shadow-2xs"
                  onClick={handleRefreshClick}
                  disabled={isSpinning}
                  title="Refresh Table Data"
                >
                  <RefreshCw
                    className={cn('h-3.5 w-3.5 transition-transform', isSpinning && 'animate-spin text-primary')}
                  />
                </Button>
              )}

              {actions}
            </div>
          </div>
        )}

        {/* Scrollable Table Content */}
        <div className="overflow-x-auto w-full">
          <Table className="w-full text-xs">
            <TableHeader className="bg-muted/40 border-b border-border">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="hover:bg-transparent border-b border-border">
                  {headerGroup.headers.map((header) => {
                    const isSortable = header.column.getCanSort();
                    const sortDirection = header.column.getIsSorted();

                    return (
                      <TableHead
                        key={header.id}
                        className="h-10 py-2.5 px-4 font-semibold text-[11px] tracking-wider uppercase text-muted-foreground whitespace-nowrap"
                      >
                        {header.isPlaceholder ? null : (
                          <div
                            className={cn(
                              'flex items-center gap-1',
                              isSortable && 'cursor-pointer select-none hover:text-foreground'
                            )}
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                            {isSortable && (
                              <span className="shrink-0">
                                {sortDirection === 'asc' ? (
                                  <ArrowUp className="h-3 w-3 text-primary" />
                                ) : sortDirection === 'desc' ? (
                                  <ArrowDown className="h-3 w-3 text-primary" />
                                ) : (
                                  <ArrowUpDown className="h-2.5 w-2.5 opacity-30" />
                                )}
                              </span>
                            )}
                          </div>
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                // Loading Skeleton
                Array.from({ length: pageSize > 5 ? 5 : pageSize }).map((_, i) => (
                  <TableRow key={`skeleton-${i}`}>
                    {columns.map((_, colIdx) => (
                      <TableCell key={`skeleton-cell-${colIdx}`} className="py-3 px-4">
                        <Skeleton className="h-4 w-full max-w-[140px]" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                    onClick={() => onRowClick?.(row.original)}
                    className={cn(
                      'transition-colors hover:bg-muted/40 border-b border-border/60',
                      onRowClick && 'cursor-pointer'
                    )}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const rendered = flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      );
                      // Safety fallback: if cell rendered a raw non-element object, extract string safely
                      const safeContent =
                        typeof rendered === 'object' &&
                        rendered !== null &&
                        !React.isValidElement(rendered)
                          ? (rendered as any).name ||
                            (rendered as any).title ||
                            (rendered as any).label ||
                            (rendered as any).code ||
                            ''
                          : rendered;

                      const isActionCell =
                        cell.column.id === 'actions' ||
                        cell.column.id.toLowerCase().includes('action') ||
                        cell.column.id === 'select';

                      return (
                        <TableCell
                          key={cell.id}
                          className="py-3 px-4 text-xs"
                          onClick={isActionCell ? (e) => e.stopPropagation() : undefined}
                        >
                          {safeContent}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              ) : (
                // Empty State
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-36 text-center"
                  >
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground py-8">
                      <Inbox className="h-9 w-9 stroke-[1.5] opacity-40" />
                      <p className="text-xs font-medium">{emptyMessage}</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Table Footer: Unified Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground px-4 py-2.5 border-t border-border bg-card">
          {/* Record Summary */}
          <div className="flex items-center gap-2 flex-wrap">
            <span>
              Showing <strong className="text-foreground">{startRecord}</strong> to{' '}
              <strong className="text-foreground">{endRecord}</strong> of{' '}
              <strong className="text-foreground">{totalCount}</strong> entries
            </span>

            {onPageSizeChange && (
              <div className="flex items-center gap-1.5 ml-3">
                <span>Rows:</span>
                <Select
                  value={pageSize.toString()}
                  onValueChange={(val) => onPageSizeChange(parseInt(val, 10))}
                >
                  <SelectTrigger className="h-7 w-16 text-xs px-2 py-0 rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent side="top">
                    {pageSizeOptions.map((opt) => (
                      <SelectItem key={opt} value={opt.toString()} className="text-xs">
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Page Nav Buttons */}
          {onPageChange && (
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 rounded-lg"
                onClick={() => onPageChange(1)}
                disabled={page <= 1 || isLoading}
                title="First Page"
              >
                <ChevronsLeft className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 rounded-lg"
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1 || isLoading}
                title="Previous Page"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>

              <span className="px-2.5 py-0.5 font-medium text-foreground text-xs">
                Page {page} of {totalPages}
              </span>

              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 rounded-lg"
                onClick={() => onPageChange(page + 1)}
                disabled={page >= totalPages || isLoading}
                title="Next Page"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 rounded-lg"
                onClick={() => onPageChange(totalPages)}
                disabled={page >= totalPages || isLoading}
                title="Last Page"
              >
                <ChevronsRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
