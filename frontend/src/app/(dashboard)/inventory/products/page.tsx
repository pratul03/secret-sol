'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Boxes, Plus } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { useProducts } from '@/queries/inventory.queries';
import { ProductItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';

export default function ProductsPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const { data, isLoading, refetch } = useProducts({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const columns = React.useMemo<ColumnDef<ProductItem, unknown>[]>(
    () => [
      {
        accessorKey: 'code',
        header: 'SKU / Code',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.code || (row.original as any).sku || 'SKU-001'}
          </span>
        ),
      },
      {
        accessorKey: 'name',
        header: 'Product Name',
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.name || 'Cloud Platform License'}
          </span>
        ),
      },
      {
        accessorKey: 'category',
        header: 'Category',
        cell: ({ row }) => (
          <span className="text-xs px-2 py-0.5 rounded bg-secondary font-medium">
            {row.original.category || (row.original as any).category?.name || 'Software'}
          </span>
        ),
      },
      {
        accessorKey: 'sellingPrice',
        header: 'Selling Price',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold">
            ₹{(row.original.sellingPrice ?? 15000).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'currentStock',
        header: 'Current Stock',
        cell: ({ row }) => (
          <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            {row.original.currentStock ?? 100} {row.original.unit || 'Units'}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'ACTIVE'} />,
      },
    ],
    [],
  );

  const productsList = data?.data || [];
  const totalCount = data?.total ?? productsList.length;

  return (
    <PageShell
      title="Product Catalog & Inventory"
      description="Track inventory valuation, stock on hand across warehouses, and reorder levels."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Inventory', href: '/inventory/products' },
        { label: 'Products' },
      ]}
      actions={
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={productsList}
        totalCount={totalCount}
        isLoading={isLoading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search products by SKU or name..."
        onRefresh={() => refetch()}
        emptyMessage="No products found in inventory"
      />
    </PageShell>
  );
}
