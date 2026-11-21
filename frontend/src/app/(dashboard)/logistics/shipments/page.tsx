'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Truck, Plus } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { DynamicModularTable, StatusBadge } from '@/components/custom';
import { useShipments } from '@/queries/logistics.queries';
import { Button } from '@/components/ui/button';

interface ShipmentItem {
  id: string;
  trackingNumber: string;
  carrier: string;
  destination: string;
  dispatchDate: string;
  deliveryDate?: string;
  status: 'PENDING' | 'IN_TRANSIT' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'FAILED';
}

export default function LogisticsPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const { data, isLoading, refetch } = useShipments({
    page,
    limit: pageSize,
    search: search || undefined,
  });

  const columns = React.useMemo<ColumnDef<ShipmentItem, unknown>[]>(
    () => [
      {
        accessorKey: 'trackingNumber',
        header: 'Tracking #',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted">
            {row.original.trackingNumber || (row.original as any).waybillNumber || 'TRK-982141'}
          </span>
        ),
      },
      {
        accessorKey: 'carrier',
        header: 'Logistics Carrier',
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.carrier || 'BlueDart Express'}
          </span>
        ),
      },
      {
        accessorKey: 'destination',
        header: 'Destination Hub',
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {row.original.destination || 'Bangalore Fulfilment Center'}
          </span>
        ),
      },
      {
        accessorKey: 'dispatchDate',
        header: 'Dispatched',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.dispatchDate ? new Date(row.original.dispatchDate).toLocaleDateString() : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status || 'IN_TRANSIT'} />,
      },
    ],
    [],
  );

  const shipmentsList = (data?.data as unknown as ShipmentItem[]) || [];
  const totalCount = data?.total ?? shipmentsList.length;

  return (
    <PageShell
      title="Logistics & Dispatch"
      description="Track outgoing dispatch consignments, waybills, carrier delivery SLAs, and PODs."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Logistics', href: '/logistics/shipments' },
        { label: 'Shipments' },
      ]}
      actions={
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Create Shipment
        </Button>
      }
    >
      <DynamicModularTable
        columns={columns}
        data={shipmentsList}
        totalCount={totalCount}
        isLoading={isLoading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search shipments by tracking number..."
        onRefresh={() => refetch()}
        emptyMessage="No shipments dispatched today"
      />
    </PageShell>
  );
}
