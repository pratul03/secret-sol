'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { ShoppingCart, Plus } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { usePurchaseOrders } from '@/queries/purchase.queries';
import { PurchaseOrderItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';

export default function PurchaseOrdersPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const { data, isLoading, refetch } = usePurchaseOrders({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const columns = React.useMemo<ColumnDef<PurchaseOrderItem, unknown>[]>(
    () => [
      {
        accessorKey: 'poNumber',
        header: 'PO #',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.poNumber || 'PO-2026-001'}
          </span>
        ),
      },
      {
        accessorKey: 'supplierName',
        header: 'Supplier / Vendor',
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.supplierName || (row.original as any).supplier?.name || 'Dell Hardware India'}
          </span>
        ),
      },
      {
        accessorKey: 'orderDate',
        header: 'PO Date',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.orderDate ? new Date(row.original.orderDate).toLocaleDateString() : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'grandTotal',
        header: 'Total Order Value',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold">
            ₹{(row.original.grandTotal ?? 320000).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'APPROVED'} />,
      },
    ],
    [],
  );

  const purchaseList = data?.data || [];
  const totalCount = data?.total ?? purchaseList.length;

  return (
    <PageShell
      title="Purchase Orders"
      description="Procurement management, supplier quotes, purchase requisitions, and vendor bills."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Purchase', href: '/purchase/orders' },
        { label: 'Orders' },
      ]}
      actions={
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Create PO
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={purchaseList}
        totalCount={totalCount}
        isLoading={isLoading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search purchase orders..."
        onRefresh={() => refetch()}
        emptyMessage="No purchase orders found"
      />
    </PageShell>
  );
}
