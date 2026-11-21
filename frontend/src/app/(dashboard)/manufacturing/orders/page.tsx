'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Factory, Plus } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { useProductionOrders } from '@/queries/manufacturing.queries';
import { Button } from '@/components/ui/button';

interface ProductionOrderItem {
  id: string;
  orderNumber: string;
  itemName: string;
  quantity: number;
  startDate: string;
  endDate?: string;
  status: 'DRAFT' | 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
}

export default function ManufacturingPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const { data, isLoading, refetch } = useProductionOrders({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const columns = React.useMemo<ColumnDef<ProductionOrderItem, unknown>[]>(
    () => [
      {
        accessorKey: 'orderNumber',
        header: 'Work Order #',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.orderNumber || (row.original as any).code || 'WO-2026-001'}
          </span>
        ),
      },
      {
        accessorKey: 'itemName',
        header: 'Product / Assembly',
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.itemName || (row.original as any).product?.name || 'Assembled Server Node'}
          </span>
        ),
      },
      {
        accessorKey: 'quantity',
        header: 'Target Qty',
        cell: ({ row }) => <span className="text-sm font-semibold">{row.original.quantity ?? 50} units</span>,
      },
      {
        accessorKey: 'startDate',
        header: 'Start Date',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.startDate ? new Date(row.original.startDate).toLocaleDateString() : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'IN_PROGRESS'} />,
      },
    ],
    [],
  );

  const ordersList = (data?.data as unknown as ProductionOrderItem[]) || [];
  const totalCount = data?.total ?? ordersList.length;

  return (
    <PageShell
      title="Manufacturing & Production"
      description="Bill of materials (BOM), work orders, job scheduling, and shop floor operations."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Manufacturing', href: '/manufacturing/orders' },
        { label: 'Orders' },
      ]}
      actions={
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          New Work Order
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={ordersList}
        totalCount={totalCount}
        isLoading={isLoading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search work orders..."
        onRefresh={() => refetch()}
        emptyMessage="No production orders scheduled"
      />
    </PageShell>
  );
}
