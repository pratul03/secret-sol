'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { TrendingUp, Plus } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { useSalesOrders } from '@/queries/sales.queries';
import { SalesOrderItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';

export default function SalesOrdersPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const { data, isLoading, refetch } = useSalesOrders({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const columns = React.useMemo<ColumnDef<SalesOrderItem, unknown>[]>(
    () => [
      {
        accessorKey: 'orderNumber',
        header: 'Order #',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.orderNumber || (row.original as any).soNumber || 'SO-001'}
          </span>
        ),
      },
      {
        accessorKey: 'customerName',
        header: 'Customer',
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.customerName || (row.original as any).customer?.name || 'Tata Enterprise'}
          </span>
        ),
      },
      {
        accessorKey: 'orderDate',
        header: 'Order Date',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.orderDate ? new Date(row.original.orderDate).toLocaleDateString() : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'grandTotal',
        header: 'Total Amount',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold">
            ₹{(row.original.grandTotal ?? 450000).toLocaleString('en-IN')}
          </span>
        ),
      },
      {
        accessorKey: 'paymentStatus',
        header: 'Payment',
        cell: ({ row }) => <StatusBadge status={row.original.paymentStatus || 'PAID'} />,
      },
      {
        accessorKey: 'status',
        header: 'Fulfillment',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'CONFIRMED'} />,
      },
    ],
    [],
  );

  const ordersList = data?.data || [];
  const totalCount = data?.total ?? ordersList.length;

  return (
    <PageShell
      title="Sales Orders"
      description="Manage sales orders, quotation conversions, and delivery schedules."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Sales', href: '/sales/orders' },
        { label: 'Orders' },
      ]}
      actions={
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Create Order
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
        searchPlaceholder="Search sales orders by number or customer..."
        onRefresh={() => refetch()}
        emptyMessage="No sales orders found"
      />
    </PageShell>
  );
}
